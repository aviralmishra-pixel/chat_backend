import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Message } from './entities/message.entity';
import { MessageService } from './messages.service';
import { MessagesController } from './messages.controller';
import { ConversationsModule } from 'src/conversations/conversations.module';


@Module({
  imports: [
    TypeOrmModule.forFeature([ Message,]),
    ConversationsModule
  ],
  controllers: [
    MessagesController,
  ],

  providers: [
    MessageService,
  ],

  exports: [
    MessageService,
  ],
})
export class MessageModule {}