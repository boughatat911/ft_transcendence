import { Injectable } from "@nestjs/common";
import { MailerService } from "@nestjs-modules/mailer";
import { RequestTimeoutException } from "@nestjs/common";


@Injectable()
export class MailService {
    constructor( private readonly mailerService: MailerService) {}
    
    public async sendLogInEmail(email: string){

        try{
            const today = new Date();
            await this.mailerService.sendMail({
                    to: email,
                    from: `<no-reply@SellerFlow.com>`,
                    subject: 'Log in',
                    template: 'login',
                    context: { email, today }
            })
            } catch (error) {
                console.log(error);
                throw new RequestTimeoutException();
            }
    }


    /**
     * send verify email templates
     * @param email email of the registred user
     * @param link link with id of the user and verification token
     */
    public async sendVerificationEmailtemplate (email: string, link: string){

        try{
            const today = new Date();
            await this.mailerService.sendMail({
                    to: email,
                    from: `<no-reply@SellerFlow.com>`,
                    subject: 'Verify your account',
                    template: 'verify-email',
                    context: { link }
            })
            } catch (error) {
                console.log(error);
                throw new RequestTimeoutException();
            }
    }


    /**
     * send reset password templates
     * @param email email of the user
     * @param link link with id of the user and reset password token
     */
    public async sendResetPasswordtemplate (email: string, ResetPasswordLink: string){

        try{
            await this.mailerService.sendMail({
                    to: email,
                    from: `<no-reply@SellerFlow.com>`,
                    subject: 'Reset password',
                    template: 'reset-password',
                    context: { ResetPasswordLink }
            })
            } catch (error) {
                console.log(error);
                throw new RequestTimeoutException();
            }
    }


     public async sendInvitationtemplate (email: string, InvitationLink: string){

        try{
            await this.mailerService.sendMail({
                    to: email,
                    from: `<no-reply@SellerFlow.com>`,
                    subject: 'invitation for workspace',
                    template: 'sendInvitation',
                    context: { InvitationLink }
            })
            } catch (error) {
                console.log(error);
                throw new RequestTimeoutException();
            }
    }
}