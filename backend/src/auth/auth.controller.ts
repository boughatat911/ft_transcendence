import { Controller, Post, Body } from '@nestjs/common';
// import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';


// @Controller('auth')
// export class AuthController {

//     constructor(private readonly authservice : AuthService) {}
//     @Post('register')
//     register(@Body() dto : RegisterDto){
//         return this.authservice.register(dto);
//     }
//     @Post('login')
//     login(@Body() dto : LoginDto){
//         return this.authservice.login(dto);
//     }


// }
