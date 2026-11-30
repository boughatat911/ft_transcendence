import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HelpController } from './help.controller.js';
import { HelpService } from './help.service.js';
import { SupportTicket } from './entities/support-ticket.entity.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([SupportTicket]),
    ],
    controllers: [HelpController],
    providers: [HelpService],
})
export class HelpModule {}
