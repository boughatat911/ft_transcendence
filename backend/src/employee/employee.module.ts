import { Module } from '@nestjs/common';
import { EmployeeService } from './employee.service.js';
import { EmployeeController } from './employee.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { invitation } from './entities/invitation.entity.js';
import { MailModule } from '../mail/mail.module.js';
import { User } from '../users/user.Entity.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';
import { PermissionsService } from '../permissions/permissions.service.js';
import { PermissionsModule } from '../permissions/permissions.module.js';

@Module({
  controllers: [EmployeeController],
  providers: [EmployeeService],
  exports: [EmployeeService],
  imports: [
    MailModule,
    PermissionsModule,
    TypeOrmModule.forFeature([invitation, User, Activity]),
  ]
})
export class EmployeeModule {}
