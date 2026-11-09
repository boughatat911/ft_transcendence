import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { JWTpayloadtypes } from "../../utils/types.js";
import { Request } from "express";
import { CURRENT_USER_KEY } from "../../utils/constants.js";

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService
    ) {} 
    
    async canActivate(context: ExecutionContext) {
        const request = context.switchToHttp().getRequest();
        const [type, Token] =  request.headers.authorization?.split(" ") ?? [];
        if (Token && type === "Bearer"){
            try {
                const payload: JWTpayloadtypes = await this.jwtService.verifyAsync(
                Token,
                {
                    secret: this.configService.get<string>("JWT_SECRET")
                }
            );
            request[CURRENT_USER_KEY] = payload;
            } catch (error) {
                throw new UnauthorizedException("access denied, invalid Token");
            }
        } else{
            throw new UnauthorizedException("access denied, No Token provided");
        }
        return true;
    }

}