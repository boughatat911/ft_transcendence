import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import { UsersService } from '../users/users.service.js';
import type { JWTpayloadtypes } from '../utils/types.js';
import {
  Body,
  BadRequestException,
  Query,
  DefaultValuePipe,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { SalesService } from './sales.service.js';

@UseGuards(AuthGuard)
@Controller('sales')
export class SalesController {
  constructor(
    private readonly salesService: SalesService,
    private readonly usersService: UsersService,
  ) {}

  @Post()
  async create(
    @Body() dto: CreateSaleDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.salesService.create(dto, organizationId, payload.id);
  }

  @Get()
  async findAll(
    @CurrentUser() payload: JWTpayloadtypes,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('session_id', new ParseIntPipe({ optional: true }))
    sessionId?: number,
  ) {
    if (page < 1 || (sessionId !== undefined && sessionId < 1))
      throw new BadRequestException('Invalid page or session');
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.salesService.findAll(organizationId, page, sessionId);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.salesService.findOne(id, organizationId);
  }
}
