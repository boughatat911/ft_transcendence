import { Injectable, 
    ConflictException, 
    UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt'

import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';


// @Injectable()
// export class AuthService {
//     constructor(private readonly userservice : UsersService) {}

//     async register(dto : RegisterDto){
//         const existingUser = await this.userservice.findByEmail(dto.email);

//         if (existingUser){
//             throw new ConflictException('email already registred');
//         }

//         const passwordHach = await bcrypt.hash(dto.password, 12);

//         const user = await this.userservice.create({
//             username : dto.username,
//             email : dto.email,
//             passwordHach,
//         })

//         return {
//             id: user.id,
//             email: user.email,
//             username: user.username, 
//         }
//     }

//     async login(dto: LoginDto){
//         const user = await this.userservice.findByEmail(dto.email);

//         if (!user){
//             throw new UnauthorizedException('invalid Email or password');
//         }

//         const validPass = await bcrypt.compare(dto.password, user.passwordHach);

//         if (!validPass){
//             throw new UnauthorizedException('invalid email or password');
//         }

//         return {
//             id: user.id,
//             email: user.email,
//             username: user.username,
//         }
//     }
// }
