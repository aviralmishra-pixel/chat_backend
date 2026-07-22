import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { SendMessageDto } from './dto/send-message.dto';
import { MessageService } from '../messages/messages.service';
import { ConversationsService } from '../conversations/conversations.service'
import { ConfigService } from '@nestjs/config';

@WebSocketGateway({cors: {  origin: '*',},})
   
export class ChatGateway
  implements OnGatewayConnection, OnGatewayDisconnect{

  @WebSocketServer()
  server!: Server;
  private connectedUsers = new Map<number, Socket>();
  constructor(
    private readonly jwtService: JwtService,
    private readonly messageService : MessageService,
    private readonly conversationsService : ConversationsService,
    private readonly configService : ConfigService,
  ) {}

async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;           
      if (!token) {
        throw new UnauthorizedException();
      }
     const payload = await this.jwtService.verifyAsync(token,{
      secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET')
     });  
     
     client.data.user = payload;
     this.connectedUsers.set(payload.sub, client);
     console.log(`User ${payload.sub} connected`);
    } catch {
      console.log('Unauthorized Socket');
      client.disconnect(true);
    }
  }

 @SubscribeMessage('sendMessage')
async handleMessage( @MessageBody() data: SendMessageDto, @ConnectedSocket() client: Socket,) {
  const sender = client.data.user;

  const conversation = await this.conversationsService.findOrCreateConversation(
      sender.sub,
      data.receiverId,
    );

  const savedMessage = await this.messageService.createMessage(
      conversation.id,
      sender.sub,
      data.message,
    );

  const receiverSocket = this.getUserSocket(data.receiverId);     // if user is offline 
  if (!receiverSocket) {
    return {
      success: true,
      message: 'Message saved. Receiver is offline.',
      data: savedMessage,
    };
  }
  client.emit('messageSent', {
    id: savedMessage.id,
    conversationId: conversation.id,
    senderId: savedMessage.senderId,
    content: savedMessage.content,
    status: savedMessage.status,
    createdAt: savedMessage.createdAt,
});
  receiverSocket.emit('receiveMessage', {
    id: savedMessage.id,
    conversationId: conversation.id,
    senderId: savedMessage.senderId,
    content: savedMessage.content,
    status: savedMessage.status,
    createdAt: savedMessage.createdAt,
  });
  return {
    success: true,
    data: {
      conversationId: conversation.id,
      message: savedMessage,
    },
  };
}

handleDisconnect(client: Socket) {
  const user = client.data.user;
  if (user) {
    this.connectedUsers.delete(user.sub);
    console.log(`User ${user.sub} disconnected`);
  }
}

private getUserSocket(userId: number): Socket | undefined {
  return this.connectedUsers.get(userId);
}


}