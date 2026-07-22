import { Controller, Get } from '@nestjs/common'
import {
  Param,
  ParseIntPipe,
  Request,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { ConversationsService } from '../conversations/conversations.service';

@Controller()
export class ConversationsController {
  constructor(private readonly conversationService :ConversationsService) {}
    
}
