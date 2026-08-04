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
import { MessageStatus } from 'src/messages/enums/message-status.enum';
import { MarkAsReadDto } from './dto/mark-as-read.dto';

@WebSocketGateway({cors:{  origin: '*',},})
   
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect{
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

     const authToken = client.handshake.auth?.token;
     const headerToken = client.handshake.headers.authorization?.startsWith('Bearer ')
     ? client.handshake.headers.authorization.substring(7)
     : undefined;
     const token = authToken || headerToken;
     if (!token) {throw new UnauthorizedException();}
     
     const payload = await this.jwtService.verifyAsync(token,{
      secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET')
     });  

     client.data.user = payload;
     this.connectedUsers.set(payload.sub, client);
      console.log(`User ${payload.sub} connected`);

     const pendingMessages = await this.messageService.getPendingMessages(payload.sub,);
      console.log(`Found ${pendingMessages.length} pending messages for user ${payload.sub}`,);

    for (const message of pendingMessages) {
      client.emit('receiveMessage', {
        id: message.id,
        conversationId: message.conversationId,
        senderId: message.senderId,
        content: message.content,
        status: MessageStatus.DELIVERED,
        createdAt: message.createdAt,
      });

      await this.messageService.updateStatus(
        message.id,
        MessageStatus.DELIVERED,
      );
    }
    } 
    catch {
      console.log('Unauthorized Socket');
      client.disconnect(true);
    }
  }


 @SubscribeMessage('sendMessage')               // send Message handler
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
    console.log('Sender:', sender.sub);
    console.log('Receiver:', data.receiverId);
    console.log('Connected Users:', [...this.connectedUsers.keys()]);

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
  }
);


  const updatedMessage = await this.messageService.updateStatus(
  savedMessage.id,
  MessageStatus.DELIVERED,
  );
  receiverSocket.emit('receiveMessage', {
    id: savedMessage.id,
    conversationId: conversation.id,
    senderId: savedMessage.senderId,
    content: savedMessage.content,
    status: savedMessage.status,
    createdAt: savedMessage.createdAt,
  }); 
  client.emit('messageDelivered', {
  messageId: updatedMessage.id,
  status: updatedMessage.status,
   });
  return {
    success: true,
    data: {
      conversationId: conversation.id,
      message: savedMessage,
    },
  };
}


@SubscribeMessage('markAsRead')              // mark as read event handler 
async handleMarkAsRead(
  @MessageBody() data: MarkAsReadDto,
  @ConnectedSocket() client: Socket,
) {
  const updatedMessage = await this.messageService.updateStatus(
    data.messageId,
    MessageStatus.READ,
  );
  const senderSocket = this.getUserSocket(updatedMessage.senderId);
  if (senderSocket) {
    senderSocket.emit('messageRead', {
      messageId: updatedMessage.id,
      status: updatedMessage.status,
    });
  }
  return {
    success: true,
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