import { Injectable, BadRequestException, InternalServerErrorException, ConflictException, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "./user.Entity.js";
import { JwtService } from "@nestjs/jwt";
import { RegisterDto } from "./dto/register.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { Repository } from "typeorm";
import * as bcrypt from 'bcrypt'
import { JWTpayloadtypes, AccessToken, GoogleOAuthContext } from '../utils/types.js'
import { MailService } from "../mail/mail.service.js";
import { randomBytes } from "node:crypto";
import { ConfigService } from "@nestjs/config";
import { ResetPasswordDto } from "./dto/reset-passwod.dto.js";
import { userType } from "../utils/enums.js";
import { EmployeeService } from "../employee/employee.service.js";
// import { use } from "passport";

export interface GoogleUser {
    googleId: string,
    email: string,
    fullName: string,
}

@Injectable()
export class AuthProvider {
    constructor(
        @InjectRepository(User) private readonly usersRepository: Repository<User>,
        private readonly jwtService: JwtService,
        private readonly mailService: MailService,
        private readonly config: ConfigService,
        private readonly employeeService: EmployeeService,
    ) { }

    public async Register(registerdto: RegisterDto) {

        const { email, password, FullName } = registerdto;
        const UserfromDb = await this.usersRepository.findOne({ where: { email } });
        if (UserfromDb) throw new BadRequestException("user already exist");

        const passwordHach = await bcrypt.hash(password, 12);
        let newUser = this.usersRepository.create({
            email,
            FullName,
            password: passwordHach,
            verificationToken: randomBytes(32).toString('hex')
        });

        newUser = await this.usersRepository.save(newUser);

        if (!newUser.verificationToken) {
            throw new InternalServerErrorException("verification token was not generated");
        }
        const link = this.generateLink(newUser.id, newUser.verificationToken);

        await this.mailService.sendVerificationEmailtemplate(email, link);

        const payload: JWTpayloadtypes = { id: newUser.id, usertype: newUser.role };

        return { message: "Verification token has been sent to your email, please verify your email address" };
    }

    public async Login(loginDto: LoginDto) {
        const { email, password } = loginDto;

        const user = await this.usersRepository.findOne({ where: { email } });


        if (!user || !user.password) throw new BadRequestException("invalid password or email");


        const isPasswordMatch = await bcrypt.compare(password, user.password);

        if (!isPasswordMatch) throw new BadRequestException("invalid password or email");

        if (!user.isAccountVerified) {
            let verificationToken = user.verificationToken;

            if (!verificationToken) {
                user.verificationToken = randomBytes(32).toString('hex');
                const result = await this.usersRepository.save(user);
                verificationToken = result.verificationToken;
            }

            const link = this.generateLink(user.id, verificationToken!);
            await this.mailService.sendVerificationEmailtemplate(email, link);


            return { message: "Verification token has been sent to your email, please verify your email address" };
        }

        const accessToken = await this.generatJWT({ id: user.id, usertype: user.role });

        // await this.mailService.sendLogInEmail(email);

        // return {accessToken};
        return { user, accessToken };
    }


    async validadeGoogleUser(googleUser: GoogleUser, context: GoogleOAuthContext): Promise<User> {

        if (context.flow === "invitation") {
            return this.employeeService.acceptGoogleInvitation(
                googleUser,
                context.invitationId,
            );
        }

        if (context.flow !== "normal") {
            throw new UnauthorizedException("invalid authentication context");
        }

        const user = await this.findByGoogleId(googleUser.googleId);
        if (user) {
            return user;
        }

        const existingUser = await this.usersRepository.findOne({
            where: {
                email: googleUser.email,
            }
        })

        if (existingUser) {
            throw new ConflictException("please sign in to you existing account to link google");
        }

        if (!googleUser.fullName?.trim()) {
            throw new BadRequestException("Full name is required to complete your profile");
        }

        return this.createGoogleUser(googleUser);
    }

    async generetGoogleToken(user: User) {
        const payload: JWTpayloadtypes = {
            id: user.id,
            usertype: user.role,
        };

        const accessToken = await this.generatJWT(payload);

        return {
            accessToken,
            hasGoogleAccount: !!user.googleId,
            hasPassword: !!user.password,
        };
    }

    async findByGoogleId(googleId: string) {
        return this.usersRepository.findOne({ where: { googleId } })
    }

    async createGoogleUser(data: GoogleUser) {
        const user = this.usersRepository.create({
            FullName: data.fullName,
            email: data.email,
            googleId: data.googleId,
            password: null,
            isAccountVerified: true,

            role: userType.ADMIN,
            organization_id: null,
        })

        return this.usersRepository.save(user);
    }

    /**
     * sending reset password to the client
     * @param password 
     * @returns 
     */
    public async sendResetPasswordLink(email: string) {
        const user = await this.usersRepository.findOne({ where: { email } });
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
    public async getResetPasswordLink(userId: number, resetPasswordToken: string) {

        // console.log("resetpasswordToken = " , resetPasswordToken);
        // const user = await this.usersRepository.findOne({where: { id: userId }});

        const user = await this.usersRepository
            .createQueryBuilder('user')
            .select('user.id')
            .addSelect('user.resetPasswordToken')
            .where('user.id = :userId', { userId })
            .getOne()

        if (!user) throw new BadRequestException("invalid link");

        if (user.resetPasswordToken === null || user.resetPasswordToken !== resetPasswordToken)
            throw new BadRequestException("invalid link");
        return { message: "valid link" };
    }


    /**
     * 
     *  reset password  
     */
    public async resetPassword(dto: ResetPasswordDto) {
        const { userId, resetPasswordToken, newPassword } = dto;

        // const user = await this.usersRepository.findOne({where: { id: userId }});
        const user = await this.usersRepository
            .createQueryBuilder('user')
            .select('user.id')
            .addSelect('user.resetPasswordToken')
            .where('user.id = :userId', { userId })
            .getOne()

        if (!user) throw new BadRequestException("invalid link");

        if (user.resetPasswordToken === null || user.resetPasswordToken !== resetPasswordToken)
            throw new BadRequestException("invalid link");

        const hashdPassword = await bcrypt.hash(newPassword, 12);
        user.password = hashdPassword;
        user.resetPasswordToken = null;
        await this.usersRepository.save(user);

        return { message: "password reset successfully, please log in" };
    }



    private async generatJWT(payload: JWTpayloadtypes): Promise<string> {
        return this.jwtService.signAsync(payload);
    }

    /**
     *  Generate email verification link
     * @param userId 
     * @param verificationToken 
     * @returns 
     */
    private generateLink(userId: number, verificationToken: string) {
        return `${this.config.get<string>("DOMAIN")}/users/verify-email/${userId}/${verificationToken}`;
    }

    async createPassword(userId: number, password: string) {
        const user = await this.usersRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new UnauthorizedException("User not found");
        }

        // Only Google-linked accounts can use this endpoint.
        if (!user.googleId) {
            throw new UnauthorizedException(
                "This account is not linked to Google",
            );
        }

        // Prevent changing an existing password through this endpoint.
        if (user.password) {
            throw new ConflictException(
                "You have already created a password",
            );
        }

        const passwordHash = await bcrypt.hash(password, 12);

        user.password = passwordHash;

        await this.usersRepository.save(user);

        return {
            message: "Password created successfully",
        };
    }
}