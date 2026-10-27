import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { UsersService } from './users.service.js';
import { LoginDto } from '../auth/dto/login.dto.js';
// import { get } from 'http';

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
    public login(@Body() body : LoginDto){
        return this.userservice.Login(body);
    }
}


