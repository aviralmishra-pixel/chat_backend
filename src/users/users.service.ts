import {BadRequestException,  Injectable ,NotFoundException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository ,Like , Not } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/users.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';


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
async findById(id: number) {
  return this.userRepository.findOne({
    where: { id },
  });
}
async create(createUserDto: CreateUserDto) {                        // create - newuser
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
async searchUsers(query: string, currentUserId: number) {         // search - feature
  if (!query?.trim() || query.trim().length<2) {
    return [];
  }
  const search = query.trim();
  const users = await this.userRepository.find({
    where: [
      {
        name: Like(`%${search}%`),
        id: Not(currentUserId),
      },
      {
        email: Like(`%${search}%`),
        id: Not(currentUserId),
      },
    ],
    select: {
      id: true,
      name: true,
      email: true,
    },
    order:{
      name :'ASC'
    },
    take: 20
  });
  return users;
}
async updateProfile (userId : number ,updateProfileDto :UpdateProfileDto){    // update-name
  const user = await this.userRepository.findOne({
    where : {id :userId}
  });
  if(!user){
    throw new NotFoundException('user not found');
  }
  user.name = updateProfileDto.name;
  const updatedUser = await this.userRepository.save(user);
  const {password ,... result} = updatedUser;
  return{
    message: 'UserProfile Updated SuccessFully',
    user: result,
  }
}
async getProfile(userId: number) {                                  // get-profile
  const user = await this.userRepository.findOne({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });
  if (!user) {
    throw new NotFoundException('User not found');
  }
  return user;
//}
}
async changePassword(userId: number, changePasswordDto: ChangePasswordDto,) {    // change password
  const { currentPassword, newPassword } = changePasswordDto;
  const user = await this.userRepository.findOne({
    where: { id: userId },
  });
  if (!user) {
    throw new NotFoundException('User not found');
  }
  const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password,);
  if (!isCurrentPasswordValid) {
    throw new BadRequestException('Current password is incorrect');
  }
  const isSamePassword = await bcrypt.compare(newPassword,user.password,);
  if (isSamePassword) {
    throw new BadRequestException('New password must be different from current password',);
  }
  user.password = await bcrypt.hash(newPassword, 10);
  await this.userRepository.save(user);
  return {
    message: 'Password updated successfully',
  };
}
async updateRefreshToken(userId: number, refreshToken: string | null) {
    await this.userRepository.update(userId, { refreshToken,});
}

}


