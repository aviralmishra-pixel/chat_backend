import { Body, Controller, Post } from '@nestjs/common';
import { UseGuards, Request } from '@nestjs/common';
import { JwtGuard } from './guards/jwt.guard';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('login')
  login( @Body() loginDto: LoginDto,) {
    return this.authService.login(loginDto);
  }
  @Post('refresh')
  async refresh (@Body() refreshTokenDto : RefreshTokenDto){
    return this.authService.refresh(refreshTokenDto.refreshToken);
  }
  
@Post('logout')
@UseGuards(JwtGuard)
async logout(@Request() req) {
  return this.authService.logout(req.user.userId);
}
}