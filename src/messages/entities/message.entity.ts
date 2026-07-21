import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { MessageStatus } from '../enums/message-status.enum';
import { Conversation } from '../../conversations/entities/conversation.entity';

import { User } from '../../users/entities/users.entity';

@Entity('messages')
export class Message {

  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  senderId!: number;

  @Column()
  conversationId!: number;

  @Column({
    type: 'text',
  })
  content!: string;

  @Column({type: 'enum',enum: MessageStatus, default: MessageStatus.SENT,})
  status!: MessageStatus;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => User,{
    onDelete: 'CASCADE'
  })
  @JoinColumn({
    name: 'senderId',
  })
  sender!: User;

  @ManyToOne(
  () => Conversation,
  (conversation) => conversation.messages,
  {
    onDelete: 'CASCADE',
  },
  )
   @JoinColumn({
  name: 'conversationId',
  })
  conversation!: Conversation; 
}