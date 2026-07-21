import {BadRequestException,  Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/users.entity';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findByEmail(email: string) {
  return this.userRepository.findOne({
    where: {
      email,
    },
  });
}
  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.userRepository.findOne({
      where: {
        email: createUserDto.email,
      },
    });
    if (existingUser) { throw new BadRequestException
      ( 'Email already registered',);
     }
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10,);
    const user = this.userRepository.create({ ...createUserDto, password: hashedPassword, });
    const savedUser = await this.userRepository.save(user);
    const { password, ...result } = savedUser;
    return result;
  }
}

