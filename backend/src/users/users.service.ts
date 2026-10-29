import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { Repository } from 'typeorm';
import { User } from './user.Entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt'
import { JwtService } from '@nestjs/jwt';
import { JWTpayloadtypes, AccessToken } from '../utils/types.js'
import { updateUserDto } from './dto/update-user.dto.js';
import { userType } from '../utils/enums.js';


@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User) private readonly usersRepository : Repository<User>,
        private readonly jwtService : JwtService,
    ) {}

    public async Register (registerdto : RegisterDto): Promise<AccessToken> {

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
        
        const payload : JWTpayloadtypes = {id: newUser.id, usertype: newUser.role};
        const accessToken = await this.generatJWT(payload);
        
        return {accessToken}
    }

    public async Login(loginDto : LoginDto): Promise<AccessToken> {
        const {email, password} = loginDto;
        const user = await this.usersRepository.findOne({ where: {email}});
        if (!user) throw new BadRequestException("invalid password or email");
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) throw new BadRequestException("invalid password or email");

        const accessToken = await this.generatJWT({id: user.id, usertype: user.role});

        return {accessToken}; 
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

    private async generatJWT(payload : JWTpayloadtypes) : Promise<string> {
        return this.jwtService.signAsync(payload);
    }
}
