import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { JWTpayloadtypes } from "../../utils/types.js";
import { Request } from "express";
import { CURRENT_USER_KEY } from "../../utils/constants.js";
// import {
//   CanActivate,
//   ExecutionContext,
//   Injectable,
//   UnauthorizedException,
// } from '@nestjs/common';
// import { JwtService } from '@nestjs/jwt';
// import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();


    console.log("Cookies received:", request.cookies);
    console.log("Access token exists:", !!request.cookies?.accessToken);

    // Extract JWT from cookies
    const token = request.cookies?.accessToken;

    if (!token) {
      throw new UnauthorizedException(
        'Access denied, no token provided',
      );
    }

    try {
      const payload: JWTpayloadtypes =
        await this.jwtService.verifyAsync(token, {
          secret: this.configService.get<string>('JWT_SECRET'),
        });

      request[CURRENT_USER_KEY] = payload;

      return true;
    } catch (error) {
      throw new UnauthorizedException(
        'Access denied, invalid token',
      );
    }
  }
}





















// export class AuthGuard implements CanActivate {
//     constructor(
//         private readonly jwtService: JwtService,
//         private readonly configService: ConfigService
//     ) {} 
    
//     async canActivate(context: ExecutionContext) {
//         const request = context.switchToHttp().getRequest();
//         const [type, Token] =  request.headers.authorization?.split(" ") ?? [];
//         if (Token && type === "Bearer"){
//             try {
//                 const payload: JWTpayloadtypes = await this.jwtService.verifyAsync(
//                 Token,
//                 {
//                     secret: this.configService.get<string>("JWT_SECRET")
//                 }
//             );
//             request[CURRENT_USER_KEY] = payload;
//             } catch (error) {
//                 throw new UnauthorizedException("access denied, invalid Token");
//             }
//         } else{
//             throw new UnauthorizedException("access denied, No Token provided");
//         }
//         return true;
//     }

// }