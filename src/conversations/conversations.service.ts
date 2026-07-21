import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';



export class ConversationsService{
constructor(
  @InjectRepository(Conversation)
  private readonly conversationRepository: Repository<Conversation>,
) {}

async findOrCreateConversation(userId1: number,userId2: number,): Promise<Conversation> {
  const firstParticipantId = Math.min(userId1, userId2);
  const secondParticipantId = Math.max(userId1, userId2);
  let conversation = await this.conversationRepository.findOne({
    where: {
      firstParticipantId,
      secondParticipantId,
    },
  });
  if (!conversation) {
    conversation = this.conversationRepository.create({
      firstParticipantId,
      secondParticipantId,
    });
    conversation = await this.conversationRepository.save(conversation);
  }

  return conversation;
}
}