import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards, UnauthorizedException, ParseIntPipe } from '@nestjs/common';
import { EmployeeService } from './employee.service.js';
import { InviteEmployeeDto } from './dto/invite-employee.dto.js';
import { AcceptInvitationDto } from './dto/accept-invitation.dto.js';
import { CURRENT_USER_KEY } from '../utils/constants.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { type JWTpayloadtypes } from '../utils/types.js';
import { Request } from 'express';
import { PermissionsGuard } from '../permissions/Guards/permissions.guard.js';


interface AuthenticatedRequest extends Request {
      user: {
        id: number;
        usertype: string;
      };
}

@Controller('employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post("invite")
  @UseGuards(AuthGuard)
  InviteEmployee(@Body() dto: InviteEmployeeDto,
  @Req() req: any ) {
    return this.employeeService.inviteEmployee(dto, req[CURRENT_USER_KEY].id);
  }

  @Post("accept-invitation")
  async acceptInvitation(
    @Body() dto: AcceptInvitationDto
  ) {
    return this.employeeService.accepteInvitation(dto);
  }

  @Get()
  @UseGuards(AuthGuard, PermissionsGuard('employees', 'view'))
  getEmployees(@Req() req: AuthenticatedRequest) {
    const user = req.user;

    if (!user) {
      throw new UnauthorizedException("User not authenticated");
    }

    return this.employeeService.getEmployees(user.id);
  }

  @Post("heartbeat")
  @UseGuards(AuthGuard)
  heartbeat() {
    return {
      message: "Heartbeat received"
    };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.employeeService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEmployeeDto: AcceptInvitationDto) {
    return this.employeeService.update(+id, updateEmployeeDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  removeEmployee(
    @Req() req: AuthenticatedRequest,
    @Param("id", ParseIntPipe) EmployeeId: number) {
    
    const user = req[CURRENT_USER_KEY];

    if (!user){
      throw new UnauthorizedException("user not found");
    }
    return this.employeeService.removeEmployee(user.id, EmployeeId);
  }
}
