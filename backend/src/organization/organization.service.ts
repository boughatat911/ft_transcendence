import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateOrganizationDto } from './dto/create-organization.dto.js';
import { UpdateOrganizationDto } from './dto/update-organization.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Organization } from './entities/organization.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class OrganizationService {
  @InjectRepository(Organization) private readonly organizationRepository: Repository<Organization> 


  async create(createOrganizationDto: CreateOrganizationDto) {
    const { organization_name, city, phoneNumber, address } = createOrganizationDto;
    const Org = await this.organizationRepository.findOne({where: { organization_name }})
    
    if (Org?.organization_name){
      throw new BadRequestException("organization name already exist");
    }

      let NewOrganization = this.organizationRepository.create({
        organization_name,
        city,
        phoneNumber,
        address
      })

    NewOrganization = await this.organizationRepository.save(NewOrganization);
    
    return { NewOrganizationId: NewOrganization.id , message: 'new organization created successfully'};

  }

  findAll() {
    return `This action returns all organization`;
  }

  findOne(id: number) {
    return `This action returns a #${id} organization`;
  }

  update(id: number, updateOrganizationDto: UpdateOrganizationDto) {
    return `This action updates a #${id} organization`;
  }

  remove(id: number) {
    return `This action removes a #${id} organization`;
  }
}
