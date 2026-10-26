import { BadRequestException, Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { Repository } from 'typeorm';
import { User } from './user.Entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt'

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User) private readonly usersRepository : Repository<User>
    ) {}

    public async Register (registerdto : RegisterDto){

        const {email , password, username} = registerdto;
        const UserfromDb = await this.usersRepository.findOne({ where : {email} });
        if (UserfromDb) throw new BadRequestException("user already exist");

        const passwordHach = await bcrypt.hash(password, 12);
        let newUser = this.usersRepository.create({
            email,
            username,
            password: passwordHach,
        });

        newUser = await this.usersRepository.save(newUser);
        
        
        return newUser

    }
}
