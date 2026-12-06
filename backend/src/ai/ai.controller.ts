import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service.js';
import { CreateAiDto } from './dto/create-ai.dto.js';

import { Res } from '@nestjs/common';
import type { Response } from 'express';

import {
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { ThrottlerGuard, Throttle } from '@nestjs/throttler';


@UseGuards(ThrottlerGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) { }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('analyze-image')
  @UseInterceptors(
    FileInterceptor('image', {
      limits: {
        fileSize: 10 * 1024 * 1024, // 10 MB
      },
    }),
  )
  async analyzeImage(
    @UploadedFile()
    file: {
      buffer: Buffer;
      mimetype: string;
    },
    @Body('prompt') prompt: string,
  ) {
    if (!file) {
      throw new BadRequestException('Image is required');
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException('Unsupported file type');
    }

    return this.aiService.analyzeImage(file, prompt);
  }
  @Post()
  create(@Body() createAiDto: CreateAiDto) {
    return this.aiService.create(createAiDto);
  }


  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('stream')
  async stream(
    @Body() createAiDto: CreateAiDto,
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    res.flushHeaders();

    try {
      const stream = await this.aiService.stream(createAiDto);

      for await (const chunk of stream) {
        if (res.destroyed) break;

        const content = chunk.choices[0]?.delta?.content;

        if (typeof content === 'string' && content.length > 0) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      if (!res.destroyed) {
        res.write('data: [DONE]\n\n');
      }
    } catch (error) {
      console.error('AI streaming error:', error);

      if (!res.destroyed) {
        res.write(
          `data: ${JSON.stringify({
            error: 'Something went wrong while generating the response.',
          })}\n\n`,
        );
      }
    } finally {
      if (!res.destroyed) {
        res.end();
      }
    }
  }


  // @Get()
  // findAll() {
  //   return this.aiService.findAll();
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.aiService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateAiDto: UpdateAiDto) {
  //   return this.aiService.update(+id, updateAiDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.aiService.remove(+id);
  // }
}
