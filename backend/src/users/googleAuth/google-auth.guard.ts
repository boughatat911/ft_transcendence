import { BadRequestException, ExecutionContext, Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { EmployeeService } from "../../employee/employee.service.js";
import { Request } from "express";





@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {

    constructor (private readonly employeeService: EmployeeService,

    ) {
        super();
    }

    async getAuthenticateOptions(context: ExecutionContext){
        
        const req = context.switchToHttp().getRequest<Request>();

        if (req.path.endsWith("/google/callback")) {
            return { session: false }
        }

        const token = req.query.invitationToken;

        if (token === undefined) {
            return {
                session: false,
                state: { flow: "normal" }
            }
        }

        if (typeof token !== "string" 
            // ||  !/^[a-f0-9]{64}$/.test(token)
        ) {
            throw new BadRequestException("Invalid invitation token");
        }

        const invitation = await this.employeeService.validateInvitation(token);

        return {
            session: false,
            state: {
                flow: "invitation",
                invitationId: invitation.id,
            },
        };
    }

}