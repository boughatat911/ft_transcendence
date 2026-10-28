import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { JWTpayloadtypes } from "../../utils/types.js";
import { CURRENT_USER_KEY } from "../../utils/constants.js";
import { Reflector } from "@nestjs/core";
import { userType } from "../../utils/enums.js";
import { UsersService } from "../users.service.js";


@Injectable()
export class AuthRoleGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly reflector: Reflector,
        private readonly userservice: UsersService
    ) {} 
    
    async canActivate(context: ExecutionContext) {

        const Role: userType[] = this.reflector.getAllAndOverride('roles',
            [context.getHandler(), context.getClass()]);

        if (!Role || Role.length === 0) return false; 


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

            const user = await this.userservice.getcurrentUser(payload.id);
            if (!user) return false;

            if (Role.includes(user.role)){
                request[CURRENT_USER_KEY] = payload;
                return true;
            }

            
            } catch (error) {
                throw new UnauthorizedException("access denied, invalid Token");
            }
        } else{
            throw new UnauthorizedException("access denied, No Token provided");
        }
        return false;
    }

}