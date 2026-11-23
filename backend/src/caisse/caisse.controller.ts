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

@Controller('caisse')
export class CaisseController {
	constructor(private readonly caisseService: CaisseService) {}
	
  @Post('sessions')
  createCaisseSession(@Body() dto: OpenCaisseSessionDto) {
    return this.caisseService.createCaisseSession(dto);
  }

  @Get('sessions/active')
  async getActiveCaisseSession(@Res() response: Response) {
    response.json(await this.caisseService.getActiveCaisseSession());
  }

  @Get('sessions/:id')
  getCaisseSessionById(@Param('id', ParseIntPipe) id: number) {
    return this.caisseService.getCaisseSessionById(id);
  }

  @Patch('sessions/:id/close')
  closeCaisseSession(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CloseCaisseSessionDto,
  ) {
    return this.caisseService.closeCaisseSession(id, dto);
  }

}
