import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards } from '@nestjs/common';
import { EmployeeService } from './employee.service.js';
import { InviteEmployeeDto } from './dto/invite-employee.dto.js';
import { AcceptInvitationDto } from './dto/accept-invitation.dto.js';
import { CURRENT_USER_KEY } from '../utils/constants.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';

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
  findAll() {
    return this.employeeService.findAll();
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
  remove(@Param('id') id: string) {
    return this.employeeService.remove(+id);
  }
}
