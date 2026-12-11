import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { CreateOrganizationDto } from './dto/create-organization.dto.js';
import { UpdateOrganizationDto } from './dto/update-organization.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Organization } from './entities/organization.entity.js';
import { Not, QueryFailedError, Repository } from 'typeorm';
import { User } from '../users/user.Entity.js';
import { NotFoundException } from '@nestjs/common';
import { userType } from '../utils/enums.js';
import { use } from 'passport';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';
import { invitation } from '../employee/entities/invitation.entity.js';
@Injectable()
export class OrganizationService {
  @InjectRepository(Organization) private readonly organizationRepository: Repository<Organization>;
  @InjectRepository(User) private readonly userRepository: Repository<User>;
  @InjectRepository(Activity) private readonly activityRepo: Repository<Activity>;


  async create(createOrganizationDto: CreateOrganizationDto, id: number) {
    const { organization_name, city, phoneNumber, address } = createOrganizationDto;
    const Org = await this.organizationRepository.findOne({ where: { organization_name } })

    if (Org?.organization_name) {
      throw new BadRequestException("organization name already exist");
    }

    let NewOrganization = this.organizationRepository.create({
      organization_name,
      city,
      phoneNumber,
      address,
      ownerUserId: id
    })

    NewOrganization = await this.organizationRepository.save(NewOrganization);

    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException();
    }

    user.organization_id = NewOrganization.id;
    await this.userRepository.save(user);

    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: NewOrganization.id,
        user_id: id,
        type: 'organization_created',
        description: `created organization "${organization_name}"`,
        metadata: { organizationId: NewOrganization.id, organizationName: organization_name },
      }),
    );

    return { NewOrganizationId: NewOrganization.id, message: 'new organization created successfully' };
  }

  findAll() {
    return `This action returns all organization`;
  }

  async findOne(id: number) {
    const org = await this.organizationRepository.findOne({
      where: { id }
    });
    return (org);
  }

  update(id: number, updateOrganizationDto: UpdateOrganizationDto) {
    return `This action updates a #${id} organization`;
  }

  async remove(organizationId: number, actorId: number): Promise<void> {
    
    try {
      await this.organizationRepository.manager.transaction(async (manager) => {
        const organizations = manager.getRepository(Organization);
        const users = manager.getRepository(User);

        const organization = await organizations.findOne({
          where: {id: organizationId},
          lock: {mode: "pessimistic_write"},
        })

        if (!organization) {
          throw new NotFoundException("organization not found");
        }

        const actor = await users.findOne({
          where: {id: actorId},
          lock: {mode: "pessimistic_write"}
        })

        if (!actor || actor.removed_at || actor.role !== userType.ADMIN
          || actor.organization_id !== organization.id || organization.ownerUserId !== actor.id
        )
        {
          throw new ForbiddenException("Only the organization owner with the admin role can delete it");
        }
		await manager.getRepository(Activity).delete({
			organization_id: organization.id,
		  });
		  // Delete all invitations belonging to this organization.
		await manager.getRepository(invitation).delete({
			organization_id: organization.id,
		});
		  // Delete organization activities.
		  await users.delete({
			organization_id: organization.id,
			id: Not(organization.ownerUserId),
		  });
		//   Delete employees, keeping the owner
        await users.delete({
          organization_id: organization.id,
          id: Not(organization.ownerUserId)
        })

        await users.update(
          {id: organization.ownerUserId ,organization_id: organization.id},
          {organization_id: null},
        );

        await organizations.delete(organization.id);
      })
    } catch (error) {
      if (error instanceof QueryFailedError &&
        error.driverError?.code === "23503"
      ) {
        throw new ConflictException("This organization still has related records that prevent deletion.")
      }
      throw error;
    }
  }

  async findDeletableOrganization(actorId: number) {
    const actor = await this.userRepository.findOne({
      where: {id: actorId}
    })

    if (!actor || actor.role !== userType.ADMIN
      || actor.removed_at || actor.organization_id === null
    )
    {
      return { organization: null }
    }

    const organization = await this.organizationRepository.findOne({
      where: {
        id : actor.organization_id,
        ownerUserId: actor.id
      },
      select: {
        id: true,
        organization_name: true
      }
    })

    return {organization};
  }
}
