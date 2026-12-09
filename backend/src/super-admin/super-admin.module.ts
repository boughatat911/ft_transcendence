import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../users/user.Entity.js';
import { SuperAdminController } from './super-admin.controller.js';
import { SuperAdminService } from './super-admin.service.js';
import { SuperAdminGuard } from '../users/Guards/super-admin.guard.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { SuperAdminSeeder } from './super-admin-seeder/super-admin-seeder.service.js';
import { Product } from '../product/entities/product.entity.js';
import { Organization } from '../organization/entities/organization.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { SupportTicket } from '../help/entities/support-ticket.entity.js';
import { HealthModule } from '../health/health.module.js';
import { ContactMessage } from '../contact/entities/contact.entity.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            User,
            Product,
            Organization,
            Sale,
            SupportTicket,
            ContactMessage,
        ]),
        HealthModule,
    ],
    controllers: [SuperAdminController],
    providers: [
        SuperAdminService,
        SuperAdminGuard,
        AuthGuard,
        SuperAdminSeeder,
    ],
})
export class SuperAdminModule { }