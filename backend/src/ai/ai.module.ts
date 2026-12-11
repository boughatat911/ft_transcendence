import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { AiService } from './ai.service.js';
import { AiController } from './ai.controller.js';
import { Conversation } from './entities/Conversation.entity.js';
import { Message } from './entities/message.entity.js';
import { UsersModule } from '../users/users.module.js';
import { CloudinaryService } from '../users/cloudinary/cloudinary.service.js';

@Module({
  controllers: [AiController],
  providers: [AiService, CloudinaryService],
  imports: [
    TypeOrmModule.forFeature([Conversation, Message]),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'default',
          ttl: 60000,
          limit: 10,
        },
      ],
    }),
    UsersModule,
  ],
})
export class AiModule {}
