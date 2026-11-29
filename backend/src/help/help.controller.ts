import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';

import { HelpService } from './help.service.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import type { JWTpayloadtypes } from '../utils/types.js';

@Controller('help')
@UseGuards(AuthGuard)
export class HelpController {
    constructor(private readonly helpService: HelpService) {}

    @Post('tickets')
    createTicket(@CurrentUser() user: JWTpayloadtypes, @Body() dto: CreateTicketDto) {
        return this.helpService.createTicket(user.id, dto);
    }

    @Get('tickets')
    getTickets(@CurrentUser() user: JWTpayloadtypes) {
        return this.helpService.getTickets(user.id);
    }
}
