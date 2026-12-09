import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { JWTpayloadtypes } from "../../utils/types.js";
import { Request } from "express";
import { CURRENT_USER_KEY } from "../../utils/constants.js";
import { IsNull, LessThan, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "../user.Entity.js";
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
    @InjectRepository(User) private readonly userRepository: Repository<User>
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();


    // console.log("Cookies received:", request.cookies);
    // console.log("Access token exists:", !!request.cookies?.accessToken);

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
      
      const account = await this.userRepository.findOne({
        where: { id: payload.id },
        select: {
          id: true,
          removed_at: true,
          role: true,
        },
      });
      if (!account || account.removed_at) {
        throw new UnauthorizedException("access denied, account removed");
      }
      request[CURRENT_USER_KEY] = {
        ...payload,
        role: account.role,
      };

      const now = new Date();
      const thirtysecondeAgo = new Date(now.getTime() - 30 * 1000);

      await this.userRepository.update(
        [
          {
            id: payload.id,
            lastseen: LessThan(thirtysecondeAgo),
          },
          {
            id: payload.id,
            lastseen: IsNull(),
          },
        ],
        {
          lastseen: now,
        }
      )

      // console.log("User ID:", payload.id);
      // console.log("Last seen updated:", now);

      return true;
    } catch (error) {
      throw new UnauthorizedException(
        'Access denied, invalid token',
      );
    }
  }
}

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = request.cookies?.accessToken;

    // No token: allow the request as a guest
    if (!token) {
      request[CURRENT_USER_KEY] = null;
      return true;
    }

    let payload: JWTpayloadtypes;

    // Verify token
    try {
      payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>("JWT_SECRET"),
      });
    } catch {
      request[CURRENT_USER_KEY] = null;
      return true;
    }

    // Check whether the account still exists
    const account = await this.userRepository.findOne({
      where: { id: payload.id },
      select: {
        id: true,
        removed_at: true,
        role: true,
      },
    });

    if (!account || account.removed_at) {
      request[CURRENT_USER_KEY] = null;
      return true;
    }

    request[CURRENT_USER_KEY] = {
      ...payload,
      role: account.role,
    };

    const now = new Date();
    const thirtySecondsAgo = new Date(now.getTime() - 30 * 1000);

    await this.userRepository.update(
      [
        { id: payload.id, lastseen: LessThan(thirtySecondsAgo) },
        { id: payload.id, lastseen: IsNull() },
      ],
      { lastseen: now },
    );

    return true;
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