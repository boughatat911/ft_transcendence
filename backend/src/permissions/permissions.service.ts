import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { userType } from '../utils/enums.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from './entities/permission.entity.js';
import { Repository } from 'typeorm';
import { User } from '../users/user.Entity.js';
import { Section } from './enums/section.enum.js';
import { updatePermissionDto } from './dto/update-permission.dto.js';

@Injectable()
export class PermissionsService {

    constructor(
        @InjectRepository(Permission) 
        private readonly permissionRepository : Repository<Permission>,
        @InjectRepository(User)
        private readonly userRepository: Repository<User>
    ) {}

    async getPermission(ownerId: number, role: userType) {
        
        const owner = await this.verifyOwner(ownerId);

        this.validateRole(role);

        const permission = await this.permissionRepository.find({
            where: {
                organization_id: owner.organization_id,
                role,
            },
        });

        return Object.values(Section).map((section) => {
            const existingPermission = permission.find((permission) => permission.section === section);

            return {
                section,
                view: existingPermission?.view ?? false,
                create: existingPermission?.create ?? false,
                edit: existingPermission?.edit ?? false,
                delete: existingPermission?.delete ?? false,
            };
        });
    }

    async updatePermissions(ownerId: number, dto: updatePermissionDto){

        const owner = await this.verifyOwner(ownerId);
        this.validateRole(dto.role);

        const permission = dto.permission.map((permission) => ({
            organization_id: owner.organization_id,
            role: dto.role,
            section: permission.section,
            view: permission.view,
            create: permission.create,
            edit: permission.edit,
            delete: permission.delete,
        })
    );
        await this.permissionRepository.upsert(permission, ["organization_id", "role", "section"]);

        return {
            message: "permission updated successfully",
            role: dto.role,
        }
    }


    private async verifyOwner(ownerId: number){
        console.log("Received ownerId:", ownerId);
        const owner = await this.userRepository.findOne({where: {id: ownerId}})

        console.log("Owner found:", !!owner);
        if (!owner){
            throw new UnauthorizedException("user not found");
        }

        if (owner.role !== userType.ADMIN){
            throw new ForbiddenException("olmy the owner cam manage permission");
        }

        if (!owner.organization_id){
            throw new ForbiddenException("organization not found");
        }

        return {...owner,
            organization_id: owner.organization_id,
        };
    }
    
    private validateRole(role: userType) {

        if (!Object.values(userType).includes(role)){
            throw new BadRequestException("invalid role");
        }

        if (role === userType.ADMIN){
            throw new BadRequestException("owner permission cannot be modified");
        }

    }
}
