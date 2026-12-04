import { Injectable, Scope, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport" 
import { Profile, Strategy, type StrategyOptions } from "passport-google-oauth20";
// import { AuthProvider } from "../auth.provider.js";
import { ConfigService } from "@nestjs/config";


@Injectable()
export class Googlestrategy extends PassportStrategy(Strategy, 'google') 
{
    constructor(
        // private readonly authprovider: AuthProvider,
        config: ConfigService,
    ) {
        const options : Omit<StrategyOptions, "store"> & {store: boolean} = {
            clientID: config.getOrThrow<string>("CLIENT_ID"),
            clientSecret: config.getOrThrow<string>("CLIENT_SECRET"),
            callbackURL: config.getOrThrow<string>("GOOGLE_CALLBACK_URL"),
            scope: ['email', 'profile'],
            state: true,
            store: true,
            passReqToCallback: false,
        };

        super(options as unknown as StrategyOptions);
    }
    
    async validate(
        accessToken: string,
        refreshToken: string,
        profile: Profile,
    ) {
        const email = profile.emails?.[0]?.value;
        
        if (!profile.id || !email || profile._json.email_verified !== true) {
            throw new UnauthorizedException("Google email is missing or not verified");
        }

        console.log('Google profile received:', !!profile.id);
        
        return {
            googleId: profile.id,
            email: email.trim().toLowerCase(),
            fullName: profile.displayName,
        }
    }   
    
}
