import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { StringValue } from 'ms';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService : ConfigService
  ) {}
  
  async login(loginDto : LoginDto){
    const user = await this.usersService.findByEmail(loginDto.email); 
    if(!user){
        throw new UnauthorizedException('Invald email or password',);
    }
    const passwordMatched = await bcrypt.compare(loginDto.password , user.password);
    if(!passwordMatched){throw new UnauthorizedException('Inavlid Password',);

    }
    const {accessToken , refreshToken } = await this.generateTokens(user.id , user.email);
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.usersService.updateRefreshToken(user.id, hashedRefreshToken,);
   return {
    accessToken,
    refreshToken,
    user: {
        id: user.id,
        name: user.name,
        email: user.email,
    },
  };
  }

  private async generateTokens(userId: number, email: string) {
  const payload :{sub :number , email :string}= {
    sub: userId,
    email,
  };
  const accessToken = await this.jwtService.signAsync(payload, {
    secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
    expiresIn: this.configService.getOrThrow<StringValue>('JWT_ACCESS_EXPIRES_IN',),
  });
  const refreshToken = await this.jwtService.signAsync(payload, {
    secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
    expiresIn: this.configService.getOrThrow<StringValue>(
      'JWT_REFRESH_EXPIRES_IN',
    ),
  });

  return {
    accessToken,
    refreshToken,
  };
}

async refresh(refreshToken: string) {
  const payload = await this.jwtService.verifyAsync(refreshToken, {
    secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
  });
  const user = await this.usersService.findById(payload.sub);
  if (!user) {
    throw new UnauthorizedException('Invalid refresh token');
  }
  if (!user.refreshToken) {                                         // check if token is not null .
  throw new UnauthorizedException('Invalid refresh token');
  }
  const isRefreshTokenValid = await bcrypt.compare(refreshToken, user.refreshToken,);
  if (!isRefreshTokenValid) {
    throw new UnauthorizedException('Invalid refresh token');
  }
  const {accessToken,refreshToken: newRefreshToken, } = await this.generateTokens(user.id, user.email);
  const hashedRefreshToken = await bcrypt.hash(newRefreshToken, 10);
  await this.usersService.updateRefreshToken(user.id, hashedRefreshToken,);
  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
}
async logout(userId: number) {
  await this.usersService.updateRefreshToken(userId, null);
  return {
    message: 'Logged out successfully',
  };
}


}