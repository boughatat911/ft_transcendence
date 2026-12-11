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
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
    @InjectRepository(Activity)
    private readonly activityRepo: Repository<Activity>,
  ) {}

  findAll(organizationId: number) {
    return this.categoryRepository.find({
      where: { organization_id: organizationId },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: number, organizationId: number) {
    const category = await this.categoryRepository.findOne({
      where: { id, organization_id: organizationId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async create(dto: CreateCategoryDto, organizationId: number, userId: number) {
    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId },
    });

    if (!organization) {
      throw new NotFoundException(`Organization ${organizationId} not found`);
    }

    try {
      const category = this.categoryRepository.create({
        organization_id: organizationId,
        name: dto.name,
      });
      const saved = await this.categoryRepository.save(category);
      await this.activityRepo.save(
        this.activityRepo.create({
          organization_id: organizationId,
          user_id: userId,
          type: 'category_created',
          description: `created category "${saved.name}"`,
          metadata: { categoryId: saved.id },
        }),
      );
      return saved;
    } catch (error) {
      this.handleConstraintError(error);
    }
  }

  async update(id: number, dto: UpdateCategoryDto, organizationId: number, userId: number) {
    const category = await this.findOne(id, organizationId);
    Object.assign(category, dto);

    try {
      const saved = await this.categoryRepository.save(category);
      await this.activityRepo.save(
        this.activityRepo.create({
          organization_id: organizationId,
          user_id: userId,
          type: 'category_updated',
          description: `updated category "${saved.name}"`,
          metadata: { categoryId: saved.id },
        }),
      );
      return saved;
    } catch (error) {
      this.handleConstraintError(error);
    }
  }

  async remove(id: number, organizationId: number, userId: number) {
    const category = await this.findOne(id, organizationId);
    const categoryName = category.name;
    await this.categoryRepository.remove(category);
    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: organizationId,
        user_id: userId,
        type: 'category_deleted',
        description: `deleted category "${categoryName}"`,
        metadata: { categoryId: id },
      }),
    );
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
