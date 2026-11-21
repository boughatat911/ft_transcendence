import { Module } from "@nestjs/common";
import { MailerModule } from "@nestjs-modules/mailer";
import { ConfigService } from "@nestjs/config";
import { MailService } from "./mail.service.js";
import { join, dirname } from "node:path";
import { EjsAdapter } from "@nestjs-modules/mailer/adapters/ejs.adapter.js";
import { fileURLToPath } from "node:url";


const __dirname = dirname(fileURLToPath(import.meta.url));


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
                    template: {
                        dir : join(__dirname, 'templates'),
                        adapter: new EjsAdapter({
                            inlineCssEnabled: true
                        })
                    },
                    preview: false,
                }
            }
        }),
    ],
    providers: [MailService],
    exports: [MailService]
})
export class MailModule{}