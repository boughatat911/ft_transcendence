import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import { UsersService } from '../users/users.service.js';
import type { JWTpayloadtypes } from '../utils/types.js';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
// import { UserGard } from '../users/Guards/user.guard.js';
import { PermissionsGuard } from '../permissions/Guards/permissions.guard.js';

@UseGuards(AuthGuard)
@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly usersService: UsersService,
    private readonly categoriesService: CategoriesService,
  ) {}

  @Get()
  @UseGuards(PermissionsGuard('inventory', 'view'))
  async findAll(@CurrentUser() payload: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.categoriesService.findAll(organizationId);
  }

  @Get(':id')
  @UseGuards(PermissionsGuard('inventory', 'view'))
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.categoriesService.findOne(id, organizationId);
  }

  @Post()
  @UseGuards(PermissionsGuard('inventory', 'create'))
  async create(
    @Body() dto: CreateCategoryDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.categoriesService.create(dto, organizationId, payload.id);
  }

  @Patch(':id')
  @UseGuards(PermissionsGuard('inventory', 'edit'))
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCategoryDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.categoriesService.update(id, dto, organizationId, payload.id);
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard('inventory', 'delete'))
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.categoriesService.remove(id, organizationId, payload.id);
  }
}
