import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async onModuleInit() {
    const adminExists = await this.findByEmail('admin@tura.com');
    if (!adminExists) {
      const passwordHash = await bcrypt.hash('password123', 10);
      const admin = this.usersRepository.create({
        email: 'admin@tura.com',
        name: 'Admin User',
        passwordHash,
        role: 'admin',
      });
      await this.usersRepository.save(admin);
      console.log('Default admin user created.');
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }
}
