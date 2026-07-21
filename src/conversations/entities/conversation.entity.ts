import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OneToMany ,Unique} from 'typeorm';
import { Message } from '../../messages/entities/message.entity';
import { ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/users.entity';

@Entity('conversations')
@Entity('conversations')
@Unique(['firstParticipantId', 'secondParticipantId'])
export class Conversation {

  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  firstParticipantId!: number;

  @Column()
  secondParticipantId!: number;

  @OneToMany(
    () => Message,
    (message) => message.conversation,
  )
  messages!: Message[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
@JoinColumn({ name: 'firstParticipantId' })
firstParticipant!: User;

@ManyToOne(() => User, { onDelete: 'CASCADE' })
@JoinColumn({ name: 'secondParticipantId' })
secondParticipant!: User;
}