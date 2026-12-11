import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  PayloadTooLargeException,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { ThrottlerGuard, Throttle } from '@nestjs/throttler';

import { AiService } from './ai.service.js';
import { CreateAiDto } from './dto/create-ai.dto.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import type { JWTpayloadtypes } from '../utils/types.js';
import {
  AI_MAX_BODY_BYTES,
  AI_MAX_IMAGE_BYTES,
  AI_MAX_PROMPT_CHARS,
  AI_MAX_TOTAL_CHARS,
} from './ai.constants.js';

@UseGuards(AuthGuard, ThrottlerGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  private assertContentLength(req: Request, max: number) {
    const header = req.headers['content-length'];
    const length = header ? Number(header) : NaN;

    if (Number.isFinite(length) && length > max) {
      throw new PayloadTooLargeException(
        `Request body is too large (max ${Math.floor(max / 1024)} KB)`,
      );
    }
  }

  private assertChatSize(req: Request, dto: CreateAiDto) {
    this.assertContentLength(req, AI_MAX_BODY_BYTES);

    const receivedBytes = Buffer.byteLength(JSON.stringify(dto ?? {}), 'utf8');
    if (receivedBytes > AI_MAX_BODY_BYTES) {
      throw new PayloadTooLargeException(
        `Request body is too large (max ${AI_MAX_BODY_BYTES / 1024} KB)`,
      );
    }

    const totalChars = dto.arrays.reduce(
      (sum, message) => sum + message.content.length,
      0,
    );
    if (totalChars > AI_MAX_TOTAL_CHARS) {
      throw new PayloadTooLargeException(
        `Conversation is too long (max ${AI_MAX_TOTAL_CHARS} characters)`,
      );
    }

    const last = dto.arrays[dto.arrays.length - 1];
    if (!last || last.role !== 'user' || !last.content.trim()) {
      throw new BadRequestException('The last message must be a non-empty user message');
    }
  }

  // ── Conversations CRUD ───────────────────────────────────────────────

  @Get('conversations')
  getConversations(@CurrentUser() user: JWTpayloadtypes) {
    return this.aiService.getConversations(user.id);
  }

  @Get('conversations/:id')
  getConversation(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    return this.aiService.getConversationMessages(id, user.id);
  }

  @Delete('conversations/:id')
  deleteConversation(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    return this.aiService.deleteConversation(id, user.id);
  }

  // ── Chat endpoints ───────────────────────────────────────────────────

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('analyze-image')
  @UseInterceptors(
    FileInterceptor('image', {
      limits: {
        fileSize: AI_MAX_IMAGE_BYTES,
        fieldSize: AI_MAX_PROMPT_CHARS * 4,
        files: 1,
        fields: 2,
      },
    }),
  )
  async analyzeImage(
    @Req() req: Request,
    @UploadedFile()
    file: {
      buffer: Buffer;
      mimetype: string;
      size: number;
    },
    @Body('prompt') prompt: string,
    @Body('conversationId') rawConversationId: string | undefined,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    this.assertContentLength(req, AI_MAX_IMAGE_BYTES + 64 * 1024);

    if (!file) {
      throw new BadRequestException('Image is required');
    }

    if (file.size > AI_MAX_IMAGE_BYTES) {
      throw new PayloadTooLargeException(
        `Image is too large (max ${AI_MAX_IMAGE_BYTES / (1024 * 1024)} MB)`,
      );
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException('Unsupported file type');
    }

    if (prompt !== undefined && typeof prompt !== 'string') {
      throw new BadRequestException('Prompt must be a string');
    }
    if (prompt && prompt.length > AI_MAX_PROMPT_CHARS) {
      throw new PayloadTooLargeException(
        `Prompt is too long (max ${AI_MAX_PROMPT_CHARS} characters)`,
      );
    }

    const conversationId = rawConversationId ? Number(rawConversationId) : undefined;

    return this.aiService.analyzeImage(file, prompt, user.id, conversationId);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post()
  create(
    @Req() req: Request,
    @Body() createAiDto: CreateAiDto,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    this.assertChatSize(req, createAiDto);
    return this.aiService.create(createAiDto, user.id);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('stream')
  async stream(
    @Req() req: Request,
    @Body() createAiDto: CreateAiDto,
    @Res() res: Response,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    this.assertChatSize(req, createAiDto);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    res.flushHeaders();

    let conversationId: number | undefined;
    let fullContent = '';

    try {
      const result = await this.aiService.stream(createAiDto, user.id);
      conversationId = result.conversationId;

      // Send the conversationId as the first event so the frontend can track it.
      res.write(`data: ${JSON.stringify({ conversationId })}\n\n`);

      for await (const chunk of result.stream) {
        if (res.destroyed) break;

        const content = chunk.choices[0]?.delta?.content;

        if (typeof content === 'string' && content.length > 0) {
          fullContent += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      if (!res.destroyed) {
        res.write('data: [DONE]\n\n');
      }

      if (conversationId && fullContent) {
        await this.aiService.saveAssistantMessage(conversationId, fullContent);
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
}
