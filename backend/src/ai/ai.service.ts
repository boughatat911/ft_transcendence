import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateAiDto } from './dto/create-ai.dto.js';
import { UpdateAiDto } from './dto/update-ai.dto.js';
import { ConfigService } from '@nestjs/config';
import { Groq } from 'groq-sdk'


@Injectable()
export class AiService {
  private readonly groq: Groq;
  constructor(private readonly configservice: ConfigService) {
    this.groq = new Groq({
      apiKey: this.configservice.get<string>('GROQ_API_KEY'),
    })
  }
  async create(createAiDto: CreateAiDto) {
    let messas = createAiDto.arrays.map((elem) => ({
      role: elem.role,
      content: elem.content,
    }));
    messas = [...messas, {
      role: "user",
      content: "if the message before this does not asking about some financilly question about his buissness deny his question (exept greeting or thanking)",
    }]
    const completion = await this.groq.chat.completions.create({
      messages: messas,
      model: "openai/gpt-oss-20b",
    });
    return JSON.stringify({
      res: completion.choices[0].message.content,
    });
  }

  async analyzeImage(
    file: {
      buffer: Buffer;
      mimetype: string;
    },
    prompt: string,
  ) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Image is required');
    }
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('Only image files are allowed');
    }

    const base64 = file.buffer.toString('base64');

    const imageUrl = `data:${file.mimetype};base64,${base64}`;

    const completion = await this.groq.chat.completions.create({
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

User's question: ${prompt || 'Analyze this image.'}
`,
            },
            {
              type: 'image_url',
              image_url: {
                url: imageUrl,
              },
            },
          ],
        },
      ],
    });

    return {
      res: completion.choices[0].message.content,
    };
  }

  findAll() {
    return `This action returns all ai`;
  }

  findOne(id: number) {
    return `This action returns a #${id} ai`;
  }

  update(id: number, updateAiDto: UpdateAiDto) {
    return `This action updates a #${id} ai`;
  }

  remove(id: number) {
    return `This action removes a #${id} ai`;
  }
}
