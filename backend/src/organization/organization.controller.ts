import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  ParseIntPipe,
} from '@nestjs/common';
import { OrganizationService } from './organization.service.js';
import { CreateOrganizationDto } from './dto/create-organization.dto.js';
import { UpdateOrganizationDto } from './dto/update-organization.dto.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import type { JWTpayloadtypes } from '../utils/types.js';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';

@Controller('organization')
@UseGuards(AuthGuard)
export class OrganizationController {
  constructor(
    private readonly organizationService: OrganizationService,
    private readonly usersService: UsersService,
  ) {}

  @Post('create')
  @UseGuards(AuthGuard)
  create(
    @Body() createOrganizationDto: CreateOrganizationDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    return this.organizationService.create(createOrganizationDto, payload.id);
  }

  @Get()
  findAll() {
    return this.organizationService.findAll();
  }

  @Get('deletable')
  @UseGuards(AuthGuard)
  findDeletableOrganization(@CurrentUser() paylod: JWTpayloadtypes) {
    return this.organizationService.findDeletableOrganization(paylod.id);
  }

  //   @Get(':id')
  //   findOne(@Param('id') id: string) {
  //     return this.organizationService.findOne(+id);
  //   }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );

    if (id !== organizationId) {
      throw new NotFoundException('Organization not found');
    }

    const organization = await this.organizationService.findOne(organizationId);

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateOrganizationDto: UpdateOrganizationDto,
  ) {
    return this.organizationService.update(+id, updateOrganizationDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @HttpCode(204)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ): Promise<void> {
    await this.organizationService.remove(id, payload.id);
  }
}
