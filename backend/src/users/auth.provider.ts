import { Injectable, BadRequestException, InternalServerErrorException } from "@nestjs/common";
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
import { ResetPasswordDto } from "./dto/reset-passwod.dto.js";

@Injectable()
export class AuthProvider {
    constructor(
        @InjectRepository(User) private readonly usersRepository : Repository<User>,
        private readonly jwtService : JwtService,
        private readonly mailService: MailService,
        private readonly config: ConfigService
        ) {}

     public async Register (registerdto : RegisterDto){
    
            const {email , password, FullName, organization_name} = registerdto;
            const UserfromDb = await this.usersRepository.findOne({ where : {email} });
            if (UserfromDb) throw new BadRequestException("user already exist");
    
            const passwordHach = await bcrypt.hash(password, 12);
            let newUser = this.usersRepository.create({
                email,
                FullName,
                password: passwordHach,
                organization_name,
                verificationToken: randomBytes(32).toString('hex')
            });
    
            newUser = await this.usersRepository.save(newUser);

            if (!newUser.verificationToken){
                throw new InternalServerErrorException("verification token was not generated");
            }
            const link = this.generateLink(newUser.id, newUser.verificationToken);

            await this.mailService.sendVerificationEmailtemplate(email, link);

            const payload : JWTpayloadtypes = {id: newUser.id, usertype: newUser.role};
    
            return { message: "Verification token has been sent to your email, please verify your email address"};        
        }
    
        public async Login(loginDto : LoginDto) {
            const {email, password} = loginDto;
            const user = await this.usersRepository.findOne({ where: {email}});
            if (!user) throw new BadRequestException("invalid password or email");
            const isPasswordMatch = await bcrypt.compare(password, user.password);
            if (!isPasswordMatch) throw new BadRequestException("invalid password or email");
    
            if (!user.isAccountVerified){
                let verificationToken = user.verificationToken;
                
                if (!verificationToken){
                    user.verificationToken = randomBytes(32).toString('hex');
                    const result = await this.usersRepository.save(user);
                    verificationToken = result.verificationToken;
                }

                const link = this.generateLink(user.id, verificationToken!);
                await this.mailService.sendVerificationEmailtemplate(email, link);

                return { message: "Verification token has been sent to your email, please verify your email address" };
            }

            const accessToken = await this.generatJWT({id: user.id, usertype: user.role});
    
            // await this.mailService.sendLogInEmail(email);

            // return {accessToken};
            return {user, accessToken};
        }

        /**
         * sending reset password to the client
         * @param password 
         * @returns 
         */
        public async sendResetPasswordLink(email: string) {
            const user = await this.usersRepository.findOne({where: {email}});
            if (!user) throw new BadRequestException("user with given email that not exist");

            user.resetPasswordToken = randomBytes(32).toString('hex');
            const result = await this.usersRepository.save(user);

            const resetPasswordLink = `${this.config.get<string>("CLIENT_DOMAIN")}/reset-password` +
            `?id=${user.id}` + 
            `&token=${result.resetPasswordToken}`;

            await this.mailService.sendResetPasswordtemplate(email, resetPasswordLink);

            return { message: "password reset link sent to your email, please check your inbox" };
        
        }

        /**
         * 
         * get reset password link
         */
        public async getResetPasswordLink(userId: number, resetPasswordToken: string){
            const user = await this.usersRepository.findOne({where: { id: userId }});
            if (!user) throw new BadRequestException("invalid link");

            if (user.resetPasswordToken === null || user.resetPasswordToken !== resetPasswordToken)
                    throw new BadRequestException("invalid link");
            return { message: "valid link" };
        }


        /**
         * 
         *  reset password  
         */
        public async resetPassword(dto: ResetPasswordDto){
            const { userId, resetPasswordToken, newPassword } = dto;

            const user = await this.usersRepository.findOne({where: { id: userId }});
            if (!user) throw new BadRequestException("invalid link");

            if (user.resetPasswordToken === null || user.resetPasswordToken !== resetPasswordToken)
                    throw new BadRequestException("invalid link");
            
            const hashdPassword = await bcrypt.hash(newPassword, 12);
            user.password = hashdPassword;
            user.resetPasswordToken = null;
            await this.usersRepository.save(user);

            return { message: "password reset successfully, please log in" };
        }



        private async generatJWT(payload : JWTpayloadtypes) : Promise<string> {
            return this.jwtService.signAsync(payload);
        }

        /**
         *  Generate email verification link
         * @param userId 
         * @param verificationToken 
         * @returns 
         */
        private generateLink(userId: number, verificationToken: string){
            return `${this.config.get<string>("DOMAIN")}/users/verify-email/${userId}/${verificationToken}`;
        }
}