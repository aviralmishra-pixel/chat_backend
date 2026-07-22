import { Body, Controller, Post, Get, Request, UseGuards,Query, Patch } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

 @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }
  
  @Get('profile')
  getprofile (@Request() req){
    return this.usersService.getProfile(req.user.userId);
   }

  @UseGuards(JwtGuard)
  @Get('search')
  async searchUsers(@Query('q') query: string, @Request() req,) {
  return this.usersService.searchUsers(query, req.user.userId);
}

  @UseGuards(JwtGuard)
  @Patch('update')
  updateProfile(@Request() req , @Body() UpdateProfileDto: UpdateProfileDto){
  return this.usersService.updateProfile(
    req.user.userId ,
    this.updateProfile
  )
}

@UseGuards(JwtGuard)
@Patch('change-password')
changePassword(
  @Request() req,
  @Body() changePasswordDto: ChangePasswordDto,
) {
  return this.usersService.changePassword(
    req.user.userId,
    changePasswordDto,
  );
}


}