import { Module } from '@nestjs/common';
import { AiService } from './ai.service.js';
import { AiController } from './ai.controller.js';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  controllers: [AiController],
  providers: [AiService],
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'default',
          ttl: 60000,
          limit: 10,
        },
      ],
    }),
    // Your existing imports
  ],
})
export class AiModule { }
