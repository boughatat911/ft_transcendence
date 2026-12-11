import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Groq } from 'groq-sdk';
import { CloudinaryService } from '../users/cloudinary/cloudinary.service.js';
import { CreateAiDto } from './dto/create-ai.dto.js';
import { Conversation } from './entities/Conversation.entity.js';
import { Message } from './entities/message.entity.js';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly groq: Groq;

  constructor(
    private readonly configService: ConfigService,
    private readonly cloudinaryService: CloudinaryService,
    @InjectRepository(Conversation)
    private readonly conversationRepo: Repository<Conversation>,
    @InjectRepository(Message)
    private readonly messageRepo: Repository<Message>,
  ) {
    this.groq = new Groq({
      apiKey: this.configService.get<string>('GROQ_API_KEY'),
    });
  }

  private async getOrCreateConversation(
    userId: number,
    conversationId?: number,
    firstMessage?: string,
  ): Promise<Conversation> {
    if (conversationId) {
      const conv = await this.conversationRepo.findOne({
        where: { id: conversationId, user_id: userId },
      });
      if (!conv) {
        throw new NotFoundException('Conversation not found');
      }
      return conv;
    }

    const title = firstMessage
      ? firstMessage.slice(0, 80) + (firstMessage.length > 80 ? '…' : '')
      : 'New conversation';

    const conv = this.conversationRepo.create({ user_id: userId, title });
    return this.conversationRepo.save(conv);
  }

  private async loadHistory(conversationId: number, limit = 5) {
    const messages = await this.messageRepo.find({
      where: { conversation_id: conversationId },
      order: { created_at: 'DESC' },
      take: limit,
    });
    return messages.reverse().map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));
  }

  private async saveMessage(
    conversationId: number,
    role: 'user' | 'assistant',
    content: string,
    imageUrl?: string | null,
  ) {
    const msg = this.messageRepo.create({
      conversation_id: conversationId,
      role,
      content,
      image_url: imageUrl ?? null,
    });
    return this.messageRepo.save(msg);
  }

  async create(createAiDto: CreateAiDto, userId: number) {
    const userMessage = createAiDto.arrays[createAiDto.arrays.length - 1];
    const conv = await this.getOrCreateConversation(
      userId,
      createAiDto.conversationId,
      userMessage.content,
    );

    await this.saveMessage(conv.id, 'user', userMessage.content);

    const history = await this.loadHistory(conv.id);

    let completion;
    try {
      completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `
      You are SellerFlow AI, a business assistant.

      Help users with business-related questions,
      including sales, inventory, expenses and profit.

      Politely decline unrelated requests, except
      greetings and ordinary conversation.
    `,
          },
          ...history,
        ],
        model: 'openai/gpt-oss-20b',
      });
    } catch (error) {
      this.logger.error('Groq API error (chat)', error);
      throw new InternalServerErrorException(
        'The AI service is temporarily unavailable. Please try again later.',
      );
    }

    const content = completion.choices?.[0]?.message?.content;
    if (!content) {
      throw new InternalServerErrorException(
        'The AI did not return a response. Please try again.',
      );
    }

    await this.saveMessage(conv.id, 'assistant', content);

    return { res: content, conversationId: conv.id };
  }

  async analyzeImage(
    file: { buffer: Buffer; mimetype: string },
    prompt: string,
    userId: number,
    conversationId?: number,
  ) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Image is required');
    }
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('Only image files are allowed');
    }

    let imageUrl: string | null = null;
    try {
      const result = await this.cloudinaryService.uploadAvatar({
        buffer: file.buffer,
        mimetype: file.mimetype,
      } as any);
      imageUrl = result?.secure_url ?? result?.url ?? null;
    } catch (error) {
      this.logger.error('Cloudinary upload failed', error);
    }

    const conv = await this.getOrCreateConversation(
      userId,
      conversationId,
      prompt || 'Image analysis',
    );

    await this.saveMessage(
      conv.id,
      'user',
      prompt || 'Analyze this image.',
      imageUrl,
    );

    const base64 = file.buffer.toString('base64');
    const dataUrl = `data:${file.mimetype};base64,${base64}`;

    let completion;
    try {
      completion = await this.groq.chat.completions.create({
        model: 'qwen/qwen3.8-27b',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `
You are SellerFlow AI, a business assistant integrated into a business management dashboard.

Analyze the uploaded image and respond according to these rules:

- Be concise and professional.
- Use simple, friendly language.
- Focus on business-related information.
- Do not write long reports.
- Avoid unnecessary introductions and conclusions.
- Use Markdown formatting.
- Use short paragraphs and bullet points.
- Highlight only the most important insights.
- Never invent numbers or information that cannot be read from the image.
- If the image is unrelated to business, politely explain that you can only help with business-related questions.

Response structure:
1. Brief description of the image.
2. Key observations (maximum 3 bullet points).
3. One short business takeaway.
4. Image tags:
   - Identify the main objects or products.
   - Generate 3 to 8 relevant descriptive tags.
   - Identify the product category when possible.
   - Never invent tags for objects that cannot be identified.

User's question: ${prompt || 'Analyze this image.'}
`,
              },
              {
                type: 'image_url',
                image_url: { url: dataUrl },
              },
            ],
          },
        ],
      });
    } catch (error) {
      this.logger.error('Groq API error (image analysis)', error);
      throw new InternalServerErrorException(
        'The AI service is temporarily unavailable. Please try again later.',
      );
    }

    const content = completion.choices?.[0]?.message?.content;
    if (!content) {
      throw new InternalServerErrorException(
        'The AI did not return a response. Please try again.',
      );
    }

    await this.saveMessage(conv.id, 'assistant', content);

    return { res: content, conversationId: conv.id, imageUrl };
  }

  async stream(createAiDto: CreateAiDto, userId: number) {
    const userMessage = createAiDto.arrays[createAiDto.arrays.length - 1];
    const conv = await this.getOrCreateConversation(
      userId,
      createAiDto.conversationId,
      userMessage.content,
    );

    await this.saveMessage(conv.id, 'user', userMessage.content);

    const history = await this.loadHistory(conv.id);

    const messages = [
      {
        role: 'system' as const,
        content: `
You are SellerFlow AI, a professional business assistant.

Help users with questions related to their business,
including sales, inventory, expenses, purchases, and analytics.

If a question is unrelated to business, politely refuse,
except for greetings and thank-you messages.

Use clear, concise language and Markdown formatting.
        `,
      },
      ...history,
    ];

    try {
      const stream = await this.groq.chat.completions.create({
        model: 'openai/gpt-oss-20b',
        messages,
        stream: true,
      });
      return { stream, conversationId: conv.id };
    } catch (error) {
      this.logger.error('Groq API error (stream)', error);
      throw new InternalServerErrorException(
        'The AI service is temporarily unavailable. Please try again later.',
      );
    }
  }

  async saveAssistantMessage(conversationId: number, content: string) {
    return this.saveMessage(conversationId, 'assistant', content);
  }

  async getConversations(userId: number) {
    return this.conversationRepo.find({
      where: { user_id: userId },
      order: { updated_at: 'DESC' },
      select: { id: true, title: true, created_at: true, updated_at: true },
    });
  }

  async getConversationMessages(conversationId: number, userId: number) {
    const conv = await this.conversationRepo.findOne({
      where: { id: conversationId, user_id: userId },
    });
    if (!conv) {
      throw new NotFoundException('Conversation not found');
    }

    const messages = await this.messageRepo.find({
      where: { conversation_id: conversationId },
      order: { created_at: 'ASC' },
      select: { id: true, role: true, content: true, image_url: true, created_at: true },
    });

    return { conversation: conv, messages };
  }

  async deleteConversation(conversationId: number, userId: number) {
    const conv = await this.conversationRepo.findOne({
      where: { id: conversationId, user_id: userId },
    });
    if (!conv) {
      throw new NotFoundException('Conversation not found');
    }
    await this.conversationRepo.remove(conv);
    return { deleted: true };
  }
}
