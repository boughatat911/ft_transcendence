import { Body, Controller, Get, HttpCode, HttpStatus, Post, Headers, UseGuards, Req } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { UsersService } from './users.service.js';
import { LoginDto } from '../auth/dto/login.dto.js';
import { AuthGuard } from './Guards/auth.guards.js';
import { CURRENT_USER_KEY } from '../utils/constants.js';
import { Roles } from './Decorator/user-role.decorator.js';
import { userType } from '../utils/enums.js';
import { AuthRoleGuard } from './Guards/auth-role.guards.js';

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

    @Get("/auth/current-user")
    @UseGuards(AuthGuard)
    public getCurrentUser(@Req() request: any){
        const paylod = request[CURRENT_USER_KEY]
        return this.userservice.getcurrentUser(paylod.id);
    }

    @Get()
    @Roles(userType.ADMIN)
    @UseGuards(AuthRoleGuard)
    public getallUsers() {
        return this.userservice.getall();
    }
}


