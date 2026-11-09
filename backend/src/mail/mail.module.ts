import { Module } from "@nestjs/common";
import { MailerModule } from "@nestjs-modules/mailer";
import { ConfigService } from "@nestjs/config";
import { MailService } from "./mail.service.js";

@Module({
     imports: [
        MailerModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => {
                
                return {
                    transport: {
                        host: config.get<string>("SMTP_HOST"),
                        port: config.get<number>("SMTP_PORT"),
                        secure: false, // https: this is just in development
                        auth: {
                            user: config.get<string>("SMTP_USERNAME"),
                            pass: config.get<string>("SMTP_PASSWORD")
                        }
                    },
                    logger: true,
                    debug: true,

                }
            }
        })
    ],
    providers: [MailService],
    exports: [MailService]
})
export class MailModule{}