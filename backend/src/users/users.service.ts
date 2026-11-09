import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { Repository } from 'typeorm';
import { User } from './user.Entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt'
import { JWTpayloadtypes, AccessToken } from '../utils/types.js'
import { updateUserDto } from './dto/update-user.dto.js';
import { userType } from '../utils/enums.js';
import { AuthProvider } from './auth.provider.js';


@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User) private readonly usersRepository : Repository<User>,
        private readonly authProvider: AuthProvider
    ) {}

    public async Register (registerdto : RegisterDto){
        return this.authProvider.Register(registerdto);
    }

    public async Login(loginDto : LoginDto): Promise<AccessToken> {
        return this.authProvider.Login(loginDto);
    }

    public async getcurrentUser(id: number){
        const user = await this.usersRepository.findOne({ where: { id }});
        if (!user) throw new NotFoundException("user not found");
        return user;
    }


    public getall(): Promise<User[]> {
        return this.usersRepository.find();
    }

    public async update(id : number, updatedto: updateUserDto){
        const {password, email, username} = updatedto;
        const user = await this.usersRepository.findOne({ where: { id } });
        if (!user){
            throw new NotFoundException();
        }

        user.email = email ?? user?.email;
        if (password){
            user.password = await bcrypt.hash(password, 12);
        }
        if (username)
            user.username = username ?? user.username; 

        return this.usersRepository.save(user);
    }

    public async delete(id : number, payload: JWTpayloadtypes){
        const user = await this.getcurrentUser(id);
        if (user.id === payload.id || payload.usertype === userType.ADMIN){
            await this.usersRepository.remove(user);
            return {message : "user deleted seccesfully"}
        }
        throw new ForbiddenException("access denied ,you are not allowed");
    }


    /**
     * 
     * @param userId id of the user flom the link 
     * @param verificationToken verification token from the link
     * @returns 
     */
     public async VerifyEmail(userId: number, verificationToken: string){
            const user = await this.getcurrentUser(userId);
            if (user.verificationToken === null)
                throw new NotFoundException("there is no verification token");
            if (user.verificationToken !== verificationToken){
                throw new BadRequestException("invalid link");
            }

            user.isAccountVerified = true;
            user.verificationToken = null;

            await this.usersRepository.save(user);
            return { message: "you email has been verified, please log in in your account" }

        }
}
