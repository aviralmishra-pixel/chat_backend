import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}
  
  async login(loginDto : LoginDto){
    const user = await this.usersService.findByEmail(loginDto.email); 
    if(!user){
        throw new UnauthorizedException('Invald email or password',);
    }
    const passwordMatched = await bcrypt.compare(loginDto.password , user.password);
    if(!passwordMatched){
        throw new UnauthorizedException('Inavlid Password',);
    }
    const payload = {
        sub : user.id,
        email :user.email
    }
    const accessToken = await this.jwtService.signAsync(payload);
    return {
       access_token : accessToken,
       user: {
        id: user.id,
        name: user.name,
        email: user.email,
       }
    };
  }
}