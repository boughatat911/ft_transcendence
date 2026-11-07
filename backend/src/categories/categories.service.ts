import { CURRENT_ORGANIZATION_ID, checkOrganization } from '../organization/current-organization.js';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Category } from './entities/category.entity.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { Organization } from '../organization/entities/organization.entity.js';

@Injectable()
export class CategoriesService {

  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {}

  findAll(organizationId?: number) {
    checkOrganization(organizationId);
    return this.categoryRepository.find({
      where: { organization_id: CURRENT_ORGANIZATION_ID },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: number) {
    const category = await this.categoryRepository.findOne({ where: { id, organization_id: CURRENT_ORGANIZATION_ID } });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async create(dto: CreateCategoryDto) {
    const organization = await this.organizationRepository.findOne({
      where: { id: CURRENT_ORGANIZATION_ID },
    });

    if (!organization) {
      throw new NotFoundException(
        `Organization ${CURRENT_ORGANIZATION_ID} not found`,
      );
    }

    try {
      const category = this.categoryRepository.create({
        organization_id: CURRENT_ORGANIZATION_ID,
        name: dto.name,
      });
      return await this.categoryRepository.save(category);
    } catch (error) {
      this.handleConstraintError(error);
    }
  }

  async update(id: number, dto: UpdateCategoryDto) {
    const category = await this.findOne(id);
    Object.assign(category, dto);

    try {
      return await this.categoryRepository.save(category);
    } catch (error) {
      this.handleConstraintError(error);
    }
  }

  async remove(id: number) {
    const category = await this.findOne(id);
    await this.categoryRepository.remove(category);
    return { deleted: true, id };
  }

  private handleConstraintError(error: unknown): never {
    if (
      error instanceof QueryFailedError &&
      (error as QueryFailedError & { driverError?: { code?: string } })
        .driverError?.code === '23505'
    ) {
      throw new ConflictException(
        'A category with this name already exists in the organization',
      );
    }

    throw error;
  }
}
