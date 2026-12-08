import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ContactMessage } from './dto/create-contact.dto.js';
import { CreateContactDto } from './dto/create-contact.dto.js';

import { ContactMessageStatus } from './entities/contact.entity.js';

@Injectable()
export class ContactService {
  constructor(
    @InjectRepository(ContactMessage)
    private readonly contactRepo: Repository<ContactMessage>,
  ) { }

  async createMessage(dto: CreateContactDto) {
    const contactMessage = this.contactRepo.create({
      name: dto.name.trim(),
      email: dto.email.trim().toLowerCase(),
      subject: dto.subject.trim(),
      message: dto.message.trim(),
    });

    await this.contactRepo.save(contactMessage);

    return {
      message: 'Your message has been received successfully.',
    };
  }

  async getMessages(page = 1, limit = 10, status = '') {
    page = Math.max(1, Math.floor(Number(page) || 1));
    limit = Math.min(100, Math.max(1, Math.floor(Number(limit) || 10)));

    if (
      status &&
      !Object.values(ContactMessageStatus).includes(
        status as ContactMessageStatus,
      )
    ) {
      throw new BadRequestException('Invalid message status.');
    }

    const where = status
      ? { status: status as ContactMessageStatus }
      : {};

    const [messages, total] = await this.contactRepo.findAndCount({
      where,
      order: {
        created_at: 'DESC',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data: messages,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}