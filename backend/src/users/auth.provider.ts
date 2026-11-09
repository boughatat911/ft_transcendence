import { Injectable, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "./user.Entity.js";
import { JwtService } from "@nestjs/jwt";
import { RegisterDto } from "./dto/register.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { Repository } from "typeorm";
import * as bcrypt from 'bcrypt'
import { JWTpayloadtypes, AccessToken } from '../utils/types.js'
import { MailService } from "../mail/mail.service.js";
import { randomBytes } from "node:crypto";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class AuthProvider {
    constructor(
        @InjectRepository(User) private readonly usersRepository : Repository<User>,
        private readonly jwtService : JwtService,
        private readonly mailService: MailService,
        private readonly config: ConfigService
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
                verificationToken: randomBytes(32).toString('hex')
            });
    
            newUser = await this.usersRepository.save(newUser);
            const link = `${this.config.get<string>("DOMAIN")}/users/verify-email/${newUser.id}/${newUser.verificationToken}`;
            
            await this.mailService.sendVerificationEmailtemplate(email, link);

            const payload : JWTpayloadtypes = {id: newUser.id, usertype: newUser.role};
    
            return { message: "Verification token has been sent to your email, please verify your email address"};        
        }
    
        public async Login(loginDto : LoginDto): Promise<AccessToken> {
            const {email, password} = loginDto;
            const user = await this.usersRepository.findOne({ where: {email}});
            if (!user) throw new BadRequestException("invalid password or email");
            const isPasswordMatch = await bcrypt.compare(password, user.password);
            if (!isPasswordMatch) throw new BadRequestException("invalid password or email");
    
            const accessToken = await this.generatJWT({id: user.id, usertype: user.role});
    
            await this.mailService.sendLogInEmail(email);

            return {accessToken};
        }

        private async generatJWT(payload : JWTpayloadtypes) : Promise<string> {
            return this.jwtService.signAsync(payload);
        }
}