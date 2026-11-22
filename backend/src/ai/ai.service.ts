import { Injectable } from '@nestjs/common';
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
