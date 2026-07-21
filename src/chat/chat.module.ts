import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ChatGateway } from './chat.gateway';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from 'src/auth/auth.module';
import { MessageModule } from '../messages/messages.module';
import { ConversationsModule } from '../conversations/conversations.module';

@Module({
  imports:[
    AuthModule,
    MessageModule,
    ConversationsModule,
  ],
  controllers: [ChatController],
  providers: [ChatService, ChatGateway] ,
})
export class ChatModule {}
