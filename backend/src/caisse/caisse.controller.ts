import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { CaisseService } from './caisse.service.js';
import { OpenCaisseSessionDto } from './dto/open-caisse-session.dto.js';
import { CloseCaisseSessionDto } from './dto/close-caisse-session.dto.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import type { JWTpayloadtypes } from '../utils/types.js';
import { UsersService } from '../users/users.service.js';
import { UseGuards } from '@nestjs/common';
import { PermissionsGuard } from '../permissions/Guards/permissions.guard.js';

@Controller('caisse')
@UseGuards(AuthGuard)
export class CaisseController {
  constructor(
    private readonly caisseService: CaisseService,
    private readonly usersService: UsersService,
  ) { }

  @Post('sessions')
  @UseGuards(PermissionsGuard('caisse', 'create'))
  async createCaisseSession(
    @Body() dto: OpenCaisseSessionDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );

    return this.caisseService.createCaisseSession(
      dto,
      organizationId,
      payload.id,
    );
  }

  //   @Get('sessions/active')
  //   async getActiveCaisseSession(@Res() response: Response) {
  //     response.json(await this.caisseService.getActiveCaisseSession());
  //   }
  // @Get('sessions/active')
  // @UseGuards(AuthGuard)
  // async getActiveCaisseSession(
  //   @CurrentUser() payload: JWTpayloadtypes,
  // ) {
  //   const organizationId =
  //     await this.usersService.getOrganizationId(payload.id);

  // //   return this.caisseService.getActiveCaisseSession();
  // return this.caisseService.getActiveCaisseSession(organizationId);
  // }
  @Get('sessions/active')
  @UseGuards(PermissionsGuard('caisse', 'view'))
  async getActiveCaisseSession(
    @CurrentUser() payload: JWTpayloadtypes,
    @Res() response: Response,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );

    response.json(
      await this.caisseService.getActiveCaisseSession(organizationId),
    );
  }

  //   @Get('sessions/:id')
  //   getCaisseSessionById(@Param('id', ParseIntPipe) id: number) {
  //     return this.caisseService.getCaisseSessionById(id);
  //   }

  //   @Patch('sessions/:id/close')
  //   closeCaisseSession(
  //     @Param('id', ParseIntPipe) id: number,
  //     @Body() dto: CloseCaisseSessionDto,
  //   ) {
  //     return this.caisseService.closeCaisseSession(id, dto);
  //   }
  @Get('sessions/:id')
  @UseGuards(PermissionsGuard('caisse', 'view'))
  async getCaisseSessionById(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );

    return this.caisseService.getCaisseSessionById(id, organizationId);
  }

  @Patch('sessions/:id/close')
  @UseGuards(PermissionsGuard('caisse', 'edit'))
  async closeCaisseSession(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CloseCaisseSessionDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );

    return this.caisseService.closeCaisseSession(
      id,
      dto,
      organizationId,
      payload.id,
    );
    // return this.caisseService.closeCaisseSession(id, dto, organizationId, payload.id);
  }
}
