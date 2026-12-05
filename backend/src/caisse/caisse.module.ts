import { Module } from '@nestjs/common';
import { CaisseController } from './caisse.controller.js';
import { CaisseService } from './caisse.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaisseSession } from './entities/caisse-session.entity.js';
import { UsersModule } from '../users/users.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
@Module({
  imports: [TypeOrmModule.forFeature([CaisseSession]), UsersModule, PermissionsModule],
  controllers: [CaisseController],
  providers: [CaisseService],
  exports: [CaisseService],
})
export class CaisseModule {}
