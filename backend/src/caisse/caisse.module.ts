import { Module } from '@nestjs/common';
import { CaisseController } from './caisse.controller.js';
import { CaisseService } from './caisse.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaisseSession } from './entities/caisse-session.entity.js';
@Module({
  imports: [TypeOrmModule.forFeature([CaisseSession])],
  controllers: [CaisseController],
  providers: [CaisseService],
  exports: [CaisseService],
})
export class CaisseModule {}
