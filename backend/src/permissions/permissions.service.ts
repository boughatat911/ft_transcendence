import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { userType } from '../utils/enums.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Permission } from './entities/permission.entity.js';
import { Repository } from 'typeorm';
import { User } from '../users/user.Entity.js';
import { Section } from './enums/section.enum.js';
import { updatePermissionDto } from './dto/update-permission.dto.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';

@Injectable()
export class PermissionsService {

    constructor(
        @InjectRepository(Permission)
        private readonly permissionRepository : Repository<Permission>,
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        @InjectRepository(Activity)
        private readonly activityRepo: Repository<Activity>,
    ) {}

    async hasPermission(userId: number, section: string, perm: string) {
        const userPermissions = await this.getPermissionsByUserId(userId)
        
        const sectionPerm = userPermissions.find((perm) => perm.section === section)
        if (!sectionPerm) {
            return false
        }

        if (perm === "create" && sectionPerm.create == true) return true
        if (perm === "view" && sectionPerm.view == true) return true
        if (perm === "edit" && sectionPerm.edit == true) return true
        if (perm === "delete" && sectionPerm.delete == true) return true

        return false
    }

    async isAdmin(userId: number) {
        const user = await this.userRepository.findOne({
            where: {
                id: userId
            }
        })

        if (!user) {
            throw new UnauthorizedException("User not found")
        }

        return user.role == 'admin'
    }

    private async getPermissionsByUserId(userId: number) {
        const user = await this.userRepository.findOne({
            where: {
                id: userId
            }
        })

        if (!user) {
            throw new UnauthorizedException("User not found")
        }

        const permissions = await this.permissionRepository.find({
            where: {
                organization_id: user.organization_id!,
                role: user.role,
            }
        });

        return permissions
    }

    async getPermissions(ownerId: number, role: userType) {
        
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

        await this.activityRepo.save(
            this.activityRepo.create({
                organization_id: owner.organization_id,
                user_id: ownerId,
                type: 'permissions_updated',
                description: `updated permissions for role "${dto.role}"`,
                metadata: { role: dto.role, sections: dto.permission.map((p) => p.section) },
            }),
        );

        return {
            message: "permission updated successfully",
            role: dto.role,
        }
    }


    private async verifyOwner(ownerId: number){

        const owner = await this.userRepository.findOne({where: {id: ownerId}})

        if (!owner){
            throw new UnauthorizedException("user not found");
        }

        if (owner.role !== userType.ADMIN){
            throw new ForbiddenException("only the owner can manage permission");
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
