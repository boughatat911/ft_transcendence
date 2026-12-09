import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards, Req, Put, Delete, Param, ParseIntPipe, Res, UnauthorizedException, Redirect } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { UsersService } from './users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { AuthGuard, OptionalAuthGuard } from './Guards/auth.guards.js';
import { Roles } from './Decorator/user-role.decorator.js';
import { userType } from '../utils/enums.js';
import { AuthRoleGuard } from './Guards/auth-role.guards.js';
import { CurrentUser } from './Decorator/current-user.decorator.js';
import type { GoogleOAuthContext, JWTpayloadtypes } from '../utils/types.js';
import { updateUserDto } from './dto/update-user.dto.js';
import type { Response, Request } from 'express';
import { ForgoPasswordtDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-passwod.dto.js';
import { GoogleAuthGuard } from './googleAuth/google-auth.guard.js';
import { AuthProvider, GoogleUser } from './auth.provider.js';
import { User } from './user.Entity.js';
import { ConfigService } from '@nestjs/config';
import {
    Patch,
    UploadedFile,
    UseInterceptors,
    BadRequestException,
} from '@nestjs/common';
import { CreatePasswordDto } from './dto/create-password.dto.js';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Multer } from 'multer';


export interface GoogleAuthenticateRequest extends Request {
    user: GoogleUser;

    authInfo?: {
        state: GoogleOAuthContext;
    }
}

@Controller('users')
export class UsersController {
    constructor(
        private readonly userservice: UsersService,
        private readonly authprovider: AuthProvider,
        private readonly configService: ConfigService
    ) { }

    @Post("/auth/register")
    public register(@Body() body: RegisterDto) {
        return this.userservice.Register(body);
    }

    @Post("/auth/login")
    @HttpCode(HttpStatus.OK)
    public async login(@Body() body: LoginDto, @Res({ passthrough: true }) res: Response) {

        const result = await this.userservice.Login(body);
        if (!("accessToken" in result)) {
            return result;
        }

        res.cookie("accessToken", result.accessToken, {
            httpOnly: true,
            // secure: process.env === "production",
            sameSite: 'lax',
            path: '/',
            maxAge: 1000 * 60 * 60 * 24
        });

        return { user: result.user, message: "Login successful" };
    }

    @Get("/auth/current-user")
    @UseGuards(OptionalAuthGuard)
    public getCurrentUser(@CurrentUser() payload: JWTpayloadtypes | null) {
        if (!payload) return null;

        return this.userservice.getcurrentUser(payload.id);
    }

    // @Get()
    // @Roles(userType.ADMIN)
    // @UseGuards(AuthRoleGuard)
    // public getallUsers() {
    //     return this.userservice.getall();
    // }

    @Put()
    @Roles(userType.ADMIN, userType.CACHIER, userType.MANAGER, userType.ACCOUNTANT)
    @UseGuards(AuthRoleGuard)
    public updateUser(@CurrentUser() payload: JWTpayloadtypes, @Body() body: updateUserDto) {
        return this.userservice.update(payload.id, body);
    }

    @Delete('profile-picture')
    @UseGuards(AuthGuard)
    async deleteProfilePicture(
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.userservice.deleteAvatar(payload.id);
    }

    @Delete(":id")
    @Roles(userType.ADMIN, userType.CACHIER, userType.MANAGER, userType.ACCOUNTANT)
    @UseGuards(AuthRoleGuard)
    public deleteUser(@Param("id", ParseIntPipe) id: number, @CurrentUser() payload: JWTpayloadtypes) {
        return this.userservice.delete(id, payload);
    }

    @Get("verify-email/:id/:verificationToken")
    @Redirect()
    public async verifyEmail(
        @Param('id', ParseIntPipe) id: number,
        @Param('verificationToken') verificationToken: string
    ) {
        const loginUrl = this.configService.getOrThrow<string>("CLIENT_DOMAIN") + '/signin'
        await this.userservice.VerifyEmail(id, verificationToken);

        return { url: loginUrl, statusCode: 302 };
    }

    // POST: ~/users/forgot-password
    @Post("forgot-password")
    @HttpCode(HttpStatus.OK)
    public forgotPassword(@Body() body: ForgoPasswordtDto) {
        return this.userservice.sendResetPassword(body.email);
    }

    // Get: ~/users/reset-password/:id/:resetPasswordToken
    @Get("reset-password/:id/:resetPasswordToken")
    public getReserPassword(@Param("id", ParseIntPipe) id: number,
        @Param("resetPasswordToken") resetPasswordToken: string) {
        return this.userservice.getResetPassword(id, resetPasswordToken);
    }


    // POST: ~/users/reset-password
    @Post("reset-password")
    public resetPassword(@Body() body: ResetPasswordDto) {
        return this.userservice.resetPassword(body);
    }

    @Get("google")
    @UseGuards(GoogleAuthGuard)
    async googleAuth() { }

    @Get("google/callback")
    @UseGuards(GoogleAuthGuard)
    async googleAuthCallback(
        @Req() req: GoogleAuthenticateRequest,
        @Res() res: Response,
    ) {

        const context = req.authInfo?.state;

        // console.log("OAuth context:", req.authInfo?.state);

        if (!context || (context.flow !== "normal" && context.flow !== "invitation") ||
            (
                context.flow === "invitation" && !Number.isSafeInteger(context.invitationId)
            )
        ) {
            throw new UnauthorizedException("invalid or missing OAuth context");
        }

        const result = await this.userservice.googleLogin(req.user, context);

        res.cookie("accessToken", result.accessToken, {
            httpOnly: true,
            // secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 1000 * 60 * 60 * 24,
        })
        res.clearCookie('connect.sid')

        const destination =
            context.flow === "normal" &&
                result.hasGoogleAccount &&
                !result.hasPassword
                ? "/create-password"
                : "/dashboard";

        return res.redirect(
            `${process.env.FRONTEND_ORIGIN ?? "http://localhost:3000"}${destination}`
        );
    }

    @Post("auth/logout")
    logout(@Res({ passthrough: true }) res: Response) {
        res.clearCookie('accessToken');
        return {
            message: "Logged out successfully"
        };
    }

    @Patch('profile-picture')
    @UseGuards(AuthGuard)
    @UseInterceptors(
        FileInterceptor('image', {
            limits: {
                fileSize: 5 * 1024 * 1024, // 5 MB
            },
            fileFilter: (req, file, callback) => {
                const allowedTypes = [
                    'image/jpeg',
                    'image/png',
                ];

                if (!allowedTypes.includes(file.mimetype)) {
                    return callback(
                        new BadRequestException('Only JPEG, PNG and WebP images are allowed'),
                        false,
                    );
                }

                callback(null, true);
            },
        }),
    )
    async updateProfilePicture(
        @CurrentUser() payload: JWTpayloadtypes,
        @UploadedFile() file: Express.Multer.File,
    ) {
        return this.userservice.updateAvatar(payload.id, file);
    }

    @Patch("auth/create-password")
    @UseGuards(AuthGuard)
    async createPassword(
        @CurrentUser() payload: JWTpayloadtypes,
        @Body() body: CreatePasswordDto,
    ) {
        return this.authprovider.createPassword(payload.id, body.password);
    }
}


