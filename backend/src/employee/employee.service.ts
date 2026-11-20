import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InviteEmployeeDto } from './dto/invite-employee.dto.js';
import { AcceptInvitationDto } from './dto/accept-invitation.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { invitation } from './entities/invitation.entity.js';
import { Repository } from 'typeorm';
import { User } from '../users/user.Entity.js';
import { userType } from '../utils/enums.js';
import { createHash, randomBytes } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../mail/mail.service.js';

@Injectable()
export class EmployeeService {
  
  constructor(
    @InjectRepository(invitation) private readonly invitationRepository: Repository<invitation>,

    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly config : ConfigService,
    private readonly mailService: MailService
  ) {}
  
  
  
  async inviteEmployee(dto: InviteEmployeeDto, ownerId: number) {
    
    const owner = await this.userRepository.findOne({where: {id: ownerId}});
    if (!owner){
      throw new NotFoundException("user Not found");
    }

    if (owner.role !== userType.ADMIN){
      throw new ForbiddenException("only organization onwers can invite employee ");
    }

    if (!owner.isAccountVerified){
      throw new ForbiddenException("please verify your account");
    }

    if (!owner.organization_id){
      throw new BadRequestException("please create your organization first");
    }

    const email = dto.email.trim();
    
    const existUser = await this.userRepository.findOne({where: {email}});
    if (existUser){
      throw new BadRequestException("an account with this email already exist");
    }

    if (dto.role === userType.ADMIN){
      throw new BadRequestException("you cannot invite another owner");
    }

    const token = randomBytes(32).toString('hex');
    const tokenHach = createHash("sha256").update(token).digest("hex");

    const expireDate = new Date(Date.now() + 48 * 60 * 60 * 1000);

    const invitation = this.invitationRepository.create({
      email,
      role: dto.role,
      organization_id: owner.organization_id,
      token: tokenHach,
      DateExperation: expireDate,
    })

    await this.invitationRepository.save(invitation);

    const invitationLink = `${this.config.get<string>("CLIENT_DOMAIN")}/accept-invitation?token=${token}`;
    
    await this.mailService.sendInvitationtemplate(email, invitationLink);
    
    return { message: "Employee invitations sent successfully" };
  }

  accepteInvitation(dto: AcceptInvitationDto){
    
  }

  findAll() {
    return `This action returns all employee`;
  }

  findOne(id: number) {
    return `This action returns a #${id} employee`;
  }

  update(id: number, updateEmployeeDto: AcceptInvitationDto) {
    return `This action updates a #${id} employee`;
  }

  remove(id: number) {
    return `This action removes a #${id} employee`;
  }
}
