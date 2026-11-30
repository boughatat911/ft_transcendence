import { Injectable, Scope, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport" 
import { Profile, Strategy } from "passport-google-oauth20";
import { AuthProvider } from "../auth.provider.js";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class Googlestrategy extends PassportStrategy(Strategy, 'google') 
{
    constructor(
        private readonly authprovider: AuthProvider,
        config: ConfigService,
    ) {
        super({
            clientID: config.getOrThrow<string>("CLIENT_ID"),
            clientSecret: config.getOrThrow<string>("CLIENT_SECRET"),
            callbackURL: config.getOrThrow<string>("GOOGLE_CALLBACK_URL"),
            scope: ['email', 'profile'],
            state: true,
        });
    }
    
    async validate(
        accessToken: string,
        refreshToken: string,
        profile: Profile,
    ) {
        const email = profile.emails?.[0]?.value;
        
        if (!email || profile._json.email_verified !== true) {
            throw new UnauthorizedException("Google email is missing or not verified");
        }
        
        return this.authprovider.validadeGoogleUser({
            googleId: profile.id,
            email,
            fullName: profile.displayName,
        })
    }   
    
}

// export class GoogleStrategy extends PassportStrategy(
//   Strategy,
//   'google',
// ) {
//   constructor(
//     private readonly authprovider: AuthProvider,
//     config: ConfigService,
//   ) {
//     super({
//       clientID: config.getOrThrow<string>('CLIENT_ID'),
//       clientSecret: config.getOrThrow<string>('CLIENT_SECRET'),
//       callbackURL: config.getOrThrow<string>('GOOGLE_CALLBACK_URL'),
//       scope: ['email', 'profile'],
//       state: true,
//     });
//   }

//   async validate(
//     accessToken: string,
//     refreshToken: string,
//     profile: Profile,
//   ) {
//     return profile;
//   }
// }