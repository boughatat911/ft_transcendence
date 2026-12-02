import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateOrganizationDto } from './dto/create-organization.dto.js';
import { UpdateOrganizationDto } from './dto/update-organization.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Organization } from './entities/organization.entity.js';
import { Repository } from 'typeorm';
import { User } from '../users/user.Entity.js';
import { NotFoundException } from '@nestjs/common';

@Injectable()
export class OrganizationService {
  @InjectRepository(Organization) private readonly organizationRepository: Repository<Organization>;
  @InjectRepository(User) private readonly userRepository: Repository<User>;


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
    this.userRepository.save(user);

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

  remove(id: number) {
    return `This action removes a #${id} organization`;
  }
}
