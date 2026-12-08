import { Body, Controller, Post } from '@nestjs/common';

import { ContactService } from './contact.service.js';
import { CreateContactDto } from './dto/create-contact.dto.js';
import { Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { SuperAdminGuard } from '../users/Guards/super-admin.guard.js';

@Controller('contact')
export class ContactController {
  constructor(
    private readonly contactService: ContactService,
  ) { }

  @Post()
  async createMessage(@Body() dto: CreateContactDto) {
    return this.contactService.createMessage(dto);
  }

  @Get('messages')
  @UseGuards(AuthGuard, SuperAdminGuard)
  getMessages(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('status') status = '',
  ) {
    return this.contactService.getMessages(
      Number(page),
      Number(limit),
      status,
    );
  }
}