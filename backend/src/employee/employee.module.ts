import { Module } from '@nestjs/common';
import { EmployeeService } from './employee.service.js';
import { EmployeeController } from './employee.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { invitation } from './entities/invitation.entity.js';
import { MailModule } from '../mail/mail.module.js';
import { User } from '../users/user.Entity.js';

@Module({
  controllers: [EmployeeController],
  providers: [EmployeeService],
  // exports: [EmployeeService],
  imports: [
    MailModule,
    TypeOrmModule.forFeature([invitation, User]),
  ]
})
export class EmployeeModule {}
