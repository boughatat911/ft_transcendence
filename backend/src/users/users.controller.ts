import { Body, Controller, Get, Post } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { UsersService } from './users.service.js';
// import { get } from 'http';

@Controller('users')
export class UsersController {
    constructor (
        private readonly userservice : UsersService
    ) {}
    
    @Post("/auth")
    public register(@Body() body : RegisterDto){
        return this.userservice.Register(body);
    }
}


