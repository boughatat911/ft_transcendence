import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SupportTicket } from './entities/support-ticket.entity.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';

const ticketCreationLimits = new Map<string, { count: number; resetAt: number }>();

@Injectable()
export class HelpService {
    constructor(
        @InjectRepository(SupportTicket)
        private readonly ticketRepository: Repository<SupportTicket>,
    ) {}

    private getRateLimitKey(userId: number): string {
        return `ticket_limit_${userId}`;
    }

    private checkRateLimit(key: string): boolean {
        const limitData = ticketCreationLimits.get(key);
        if (!limitData) {
            ticketCreationLimits.set(key, { count: 1, resetAt: Date.now() + 60000 });
            return true;
        }

        if (Date.now() > limitData.resetAt) {
            ticketCreationLimits.set(key, { count: 1, resetAt: Date.now() + 60000 });
            return true;
        }

        if (limitData.count >= 5) {
            throw new BadRequestException('Too many ticket requests. Please wait a minute before trying again.');
        }

        limitData.count++;
        return true;
    }

    async createTicket(userId: number, dto: CreateTicketDto) {
        const key = this.getRateLimitKey(userId);
        this.checkRateLimit(key);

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
