import { Injectable } from "@nestjs/common";
import { User } from "../users/user.Entity.js";
import { MailerService } from "@nestjs-modules/mailer";
import { RequestTimeoutException } from "@nestjs/common";


@Injectable()
export class MailService{
    constructor( private readonly mailerService: MailerService) {}
    
    public async sendLogInEmail(email: string){

        try{
            const today = new Date();
            await this.mailerService.sendMail({
                    to: email,
                    from: `<no-reply@SellerFlow.com>`,
                    subject: 'Log in',
                    html: `
                     <div>
                        <h2>Hi ${email}</h2>
                        <p>
                            you logged in to your account in ${today.toDateString()} at ${today.toLocaleTimeString()}
                        </p>
                     </div>
                        `
            })
            } catch (error) {
                console.log(error);
                throw new RequestTimeoutException();
            }
    }
}