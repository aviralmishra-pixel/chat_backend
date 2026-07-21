import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Message } from './entities/message.entity';
import { MessageService } from './messages.service';
import { MessagesController } from './messages.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([ Message,]),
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