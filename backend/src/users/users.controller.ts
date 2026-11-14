import { Body, Controller, Get, HttpCode, HttpStatus, Post, Headers, UseGuards, Req, Put, Delete, Param, ParseIntPipe, Res } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { UsersService } from './users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { AuthGuard } from './Guards/auth.guards.js';
import { Roles } from './Decorator/user-role.decorator.js';
import { userType } from '../utils/enums.js';
import { AuthRoleGuard } from './Guards/auth-role.guards.js';
import { CurrentUser } from './Decorator/current-user.decorator.js';
import type { JWTpayloadtypes } from '../utils/types.js';
import { updateUserDto } from './dto/update-user.dto.js';
import type { Response } from 'express';
import { PassThrough } from 'node:stream';

@Controller('users')
export class UsersController {
    constructor (
        private readonly userservice : UsersService
    ) {}
    
    @Post("/auth/register")
    public register(@Body() body : RegisterDto){
        return this.userservice.Register(body);
    }

    @Post("/auth/login")
    @HttpCode(HttpStatus.OK)
    public async login(@Body() body : LoginDto, @Res({passthrough: true}) res: Response){
        
        const result = await this.userservice.Login(body);
        if (!("accessToken" in result)){
            return result;
        }

        res.cookie("accessToken", result.accessToken, {
            httpOnly: true,
            // secure: process.env === "production",
            sameSite: 'lax',
            path: '/',
            maxAge: 15 * 60 * 1000
        });

        return { message : "Login successful" };
    }

    @Get("/auth/current-user")
    @UseGuards(AuthGuard)
    public getCurrentUser(@CurrentUser() payload: JWTpayloadtypes) {
        return this.userservice.getcurrentUser(payload.id);
    }

    @Get()
    @Roles(userType.ADMIN)
    @UseGuards(AuthRoleGuard)
    public getallUsers() {
        return this.userservice.getall();
    }

    @Put()
    @Roles(userType.ADMIN, userType.CACHIER, userType.MANAGER)
    @UseGuards(AuthRoleGuard)
    public updateUser(@CurrentUser() payload: JWTpayloadtypes, @Body() body: updateUserDto){
        return this.userservice.update(payload.id, body);
    }

    @Delete(":id")
    @Roles(userType.ADMIN, userType.CACHIER, userType.MANAGER)
    @UseGuards(AuthRoleGuard)
    public deleteUser(@Param("id", ParseIntPipe) id: number, @CurrentUser() payload: JWTpayloadtypes){
        return this.userservice.delete(id, payload);
    }

    @Get("verify-email/:id/:verificationToken")
    public verifyEmail(
        @Param('id', ParseIntPipe) id: number,
        @Param('verificationToken') verificationToken: string 
    ) {
        return this.userservice.VerifyEmail(id, verificationToken);
    }

}


