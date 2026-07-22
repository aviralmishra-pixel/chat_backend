import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './entities/message.entity';
import { MessageStatus } from './enums/message-status.enum';
import { NotFoundException } from '@nestjs/common';

@Injectable()
export class MessageService {
    constructor(
  @InjectRepository(Message)
  private readonly messageRepository: Repository<Message>,
) {}
 
async createMessage( conversationId: number,senderId: number, content: string,): Promise<Message>{
  const message = this.messageRepository.create({
    conversationId,
    senderId, 
    content,
    status: MessageStatus.SENT,
  });
  return await this.messageRepository.save(message);     // msg saved to message repo .
}
async getConversationMessages(conversationId: number,page: number, limit: number,) {
  const [messages, total] =
    await this.messageRepository.findAndCount({
      where: {
        conversationId,
      },
      order: {
        createdAt: 'ASC',
      },
      skip: (page - 1) * limit,
      take: limit,
    });
  return {
    data: messages, total, page, limit, totalPages: Math.ceil(total / limit),
  };
}

async updateStatus(messageId: number, status: MessageStatus,): Promise<Message> {
  const message = await this.messageRepository.findOne({
    where: { id: messageId },
  });
  if (!message) {
    throw new NotFoundException('Message not found');
  }
  if (message.status === status) {
  return message;
}
message.status = status;
return await this.messageRepository.save(message);
}

}


