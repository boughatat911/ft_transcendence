import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SupportTicket } from './entities/support-ticket.entity.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';

@Injectable()
export class HelpService {
    constructor(
        @InjectRepository(SupportTicket)
        private readonly ticketRepository: Repository<SupportTicket>,
    ) {}

    async createTicket(userId: number, dto: CreateTicketDto) {
        const ticket = this.ticketRepository.create({
            user_id: userId,
            subject: dto.subject,
            message: dto.message,
            priority: dto.priority,
        });

        return this.ticketRepository.save(ticket);
    }

    async getTickets(userId: number) {
        return this.ticketRepository.find({
            where: { user_id: userId },
            order: { created_at: 'DESC' },
        });
    }
}
