import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './entities/message.entity';
import { MessageStatus } from './enums/message-status.enum';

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
  return await this.messageRepository.save(message);

}
}


