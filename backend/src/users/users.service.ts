import { BadRequestException, Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { Repository } from 'typeorm';
import { User } from './user.Entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt'
import { LoginDto } from '../auth/dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User) private readonly usersRepository : Repository<User>,
        private readonly jwtService : JwtService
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
        
        const payload = {id: newUser.id, usertype: newUser.role};
        const accessToken = await this.jwtService.signAsync(payload);
        
        return {accessToken}
    }

    public async Login(loginDto : LoginDto) {
        const {email, password} = loginDto;
        const user = await this.usersRepository.findOne({where: {email}});
        if (!user) throw new BadRequestException("invalid password or email");
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) throw new BadRequestException("invalid password or email");

        return user;
    }
}
