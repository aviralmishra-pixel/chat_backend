import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Request,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { ConversationsService } from '../conversations/conversations.service';
import { MessageService } from './messages.service';
import { Query } from '@nestjs/common';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messageService: MessageService,
  private readonly conversationsService: ConversationsService,) {}

 @UseGuards(JwtGuard)
 @Get(':conversationId')
async getConversationMessages(@Param('conversationId', ParseIntPipe) conversationId: number,@Query() paginationDto:PaginationDto, @Request() req,) {
  const userId = req.user.sub;
  const conversation =  await this.conversationsService.findConversationById(conversationId,);
  if (!conversation) {
    throw new ForbiddenException('Conversation not found');
  }
  const isParticipant = conversation.firstParticipantId === userId || conversation.secondParticipantId === userId;
  if (!isParticipant) { throw new ForbiddenException(
      'You are not a participant of this conversation',
    );
  }
  return await this.messageService.getConversationMessages(
    conversationId,
    paginationDto.page,
    paginationDto.limit,

  );
}

}
