import { Injectable } from '@nestjs/common';
import { User } from '../../../database/entities/user.entity';
import { UserRepository } from '../repositories/user.repository';

@Injectable()
export class UsersService {
  constructor(private readonly userRepository: UserRepository) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email: email.toLowerCase() },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findById({ id });
  }

  async findOrCreate(
    email: string,
    name: string,
    picture?: string,
  ): Promise<User> {
    const emailLower = email.toLowerCase();
    let user = await this.findByEmail(emailLower);
    if (user) {
      user.name = name;
      if (picture !== undefined) {
        user.picture = picture;
      }
      return this.userRepository.save({ data: user });
    }

    user = this.userRepository.create({
      data: {
        email: emailLower,
        name,
        picture: picture || null,
      },
    });
    return this.userRepository.save({ data: user });
  }
}
