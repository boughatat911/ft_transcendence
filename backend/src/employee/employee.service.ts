import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { inviteableRoles, InviteEmployeeDto } from './dto/invite-employee.dto.js';
import { AcceptInvitationDto } from './dto/accept-invitation.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { invitation } from './entities/invitation.entity.js';
import { Repository, DataSource, IsNull } from 'typeorm';
import { User } from '../users/user.Entity.js';
import { userType } from '../utils/enums.js';
import { createHash, randomBytes } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../mail/mail.service.js';
import * as bcrypt from 'bcrypt';
import { GoogleUser } from '../users/auth.provider.js';
import { archiveUser } from '../users/archive-user.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(invitation)
    private readonly invitationRepository: Repository<invitation>,

    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Activity)
    private readonly activityRepo: Repository<Activity>,
    private readonly config: ConfigService,
    private readonly mailService: MailService,
    private readonly dataSource: DataSource,
  ) { }

  async inviteEmployee(dto: InviteEmployeeDto, ownerId: number) {
    if (!Object.values(inviteableRoles).includes(dto.role)) {
      throw new BadRequestException('Invalid employee role');
    }

    const owner = await this.userRepository.findOne({ where: { id: ownerId } });
    if (!owner) {
      throw new NotFoundException('user Not found');
    }

    if (owner.role !== userType.ADMIN) {
      throw new ForbiddenException(
        'only organization onwers can invite employee ',
      );
    }

    if (!owner.isAccountVerified) {
      throw new ForbiddenException('please verify your account');
    }

    if (!owner.organization_id) {
      throw new BadRequestException('please create your organization first');
    }

    const email = dto.email.trim().toLocaleLowerCase();

    const existUser = await this.userRepository.findOne({ where: { email } });
    if (existUser) {
      throw new BadRequestException('an account with this email already exist');
    }

    const token = randomBytes(32).toString('hex');
    const tokenHach = createHash('sha256').update(token).digest('hex');

    const expireDate = new Date(Date.now() + 48 * 60 * 60 * 1000);

    const invitation = this.invitationRepository.create({
      email,
      role: dto.role,
      organization_id: owner.organization_id,
      token: tokenHach,
      DateExperation: expireDate,
    });

    await this.invitationRepository.save(invitation);
    const invitationLink = `${this.config.get<string>('CLIENT_DOMAIN')}/accept-invitation?token=${token}`;

    await this.mailService.sendInvitationtemplate(email, invitationLink);

    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: owner.organization_id,
        user_id: ownerId,
        type: 'employee_invited',
        description: `invited ${email} as ${dto.role}`,
        metadata: { email, role: dto.role },
      }),
    );

    return { message: 'Employee invitations sent successfully' };
  }

  async accepteInvitation(dto: AcceptInvitationDto) {
    const tokenHach = createHash('sha256').update(dto.token).digest('hex');

    const fullName = dto.fullName.trim();
    if (!fullName) {
      throw new BadRequestException('Full name is required');
    }

    const hashPassword = await bcrypt.hash(dto.password, 12);

    return this.dataSource.transaction(async (manager) => {
      const invitationRepo = manager.getRepository(invitation);
      const userRepo = manager.getRepository(User);

      const employeeInvitation = await invitationRepo
        .createQueryBuilder('inv')
        .setLock('pessimistic_write')
        .where('inv.token = :token', {
          token: tokenHach,
        })
        .getOne();

      if (!employeeInvitation) {
        throw new BadRequestException('invalid invitation link');
      }

      if (employeeInvitation.acceptedAt !== null) {
        throw new BadRequestException('this invitation has already accepted');
      }

      if (employeeInvitation.DateExperation.getTime() <= Date.now()) {
        throw new BadRequestException('this invitation has expired');
      }

      const existUser = await userRepo.findOne({
        where: { email: employeeInvitation.email },
      });

      if (existUser) {
        throw new BadRequestException(
          'an account with this user already exist',
        );
      }

      const employee = userRepo.create({
        FullName: fullName,
        email: employeeInvitation.email,
        password: hashPassword,

        role: employeeInvitation.role,
        organization_id: employeeInvitation.organization_id,

        isAccountVerified: true,
        verificationToken: null,
      });

      await userRepo.save(employee);

      employeeInvitation.acceptedAt = new Date();
      employeeInvitation.token = null;

      await invitationRepo.save(employeeInvitation);

      await manager.getRepository(Activity).save(
        manager.getRepository(Activity).create({
          organization_id: employeeInvitation.organization_id,
          user_id: employee.id,
          type: 'employee_joined',
          description: `${fullName} accepted invitation and joined as ${employeeInvitation.role}`,
          metadata: { employeeId: employee.id, role: employeeInvitation.role },
        }),
      );

      return { message: 'invitation accepted successfully, please sign in' };
    });
  }

  async getEmployees(ownerId: number) {
    console.log('Fetching employees for owner ID:', ownerId);
    0;
    const owner = await this.userRepository.findOne({ where: { id: ownerId } });
    if (!owner) {
      throw new UnauthorizedException('User not found');
    }

    if (!owner.organization_id) {
      throw new ForbiddenException('you must belong to an organization');
    }

    // console.log("Organization ID:", owner.organization_id);

    const employee = await this.userRepository.find({
      where: { organization_id: owner.organization_id, removed_at: IsNull() },
      select: {
        id: true,
        FullName: true,
        email: true,
        phoneNumber: true,
        role: true,
        isAccountVerified: true,
        organization_id: true,
        lastseen: true,
        createDat: true,
        updateDat: true,
        profile_picture: true,
        profile_picture_public_id: true,
      },
      order: {
        createDat: 'ASC',
      },
    });

    const now = Date.now();
    const onlineTreshold = 2 * 60 * 1000;
    return employee.map((employee) => ({
      ...employee,

      isOnline:
        employee.lastseen !== null &&
        now - employee.lastseen.getTime() < onlineTreshold,
    }));

    // return employee;
  }

  async validateInvitation(token: string) {
    const tokenHash = createHash('sha256').update(token).digest('hex');

    const employeeInvitation = await this.invitationRepository.findOne({
      where: { token: tokenHash },
    });

    if (!employeeInvitation) {
      throw new BadRequestException('invalid invitation link');
    }

    if (employeeInvitation.acceptedAt !== null) {
      throw new BadRequestException('the invitation has already been accepted');
    }

    if (employeeInvitation.DateExperation.getTime() <= Date.now()) {
      throw new BadRequestException('this invitation has expired');
    }

    if (!employeeInvitation.email) {
      throw new BadRequestException('invalid invitation email');
    }

    return employeeInvitation;
  }

  async acceptGoogleInvitation(
    googleUser: GoogleUser,
    invitationId: number,
  ): Promise<User> {
    const fullName = googleUser.fullName.trim();

    if (!fullName) {
      throw new BadRequestException('Full name is required');
    }

    const email = googleUser.email.trim().toLocaleLowerCase();

    return this.dataSource.transaction(async (manager) => {
      const invitationRepo = manager.getRepository(invitation);

      const employeeInvitation = await invitationRepo
        .createQueryBuilder('inv')
        .setLock('pessimistic_write')
        .where('inv.id = :id', {
          id: invitationId,
        })
        .getOne();

      if (!employeeInvitation) {
        throw new BadRequestException('Invalid invitation');
      }

      if (employeeInvitation.acceptedAt !== null) {
        throw new BadRequestException(
          'this invitation had already been accepted',
        );
      }

      if (employeeInvitation.DateExperation.getTime() <= Date.now()) {
        throw new BadRequestException('this invitation had expired');
      }

      if (
        !employeeInvitation.email ||
        employeeInvitation.email.trim().toLocaleLowerCase() !== email
      ) {
        throw new ForbiddenException(
          'google email does not match the invitation email',
        );
      }

      if (employeeInvitation.role === userType.ADMIN) {
        throw new ForbiddenException('Invalid invitation role');
      }

      const existUser = await this.userRepository.findOne({
        where: [{ email }, { googleId: googleUser.googleId }],
      });

      if (existUser) {
        throw new ConflictException(
          'an account with this edentity already exists',
        );
      }

      const employee = this.userRepository.create({
        FullName: fullName,
        email,
        googleId: googleUser.googleId,
        password: null,
        role: employeeInvitation.role,
        organization_id: employeeInvitation.organization_id,

        isAccountVerified: true,
        verificationToken: null,
      });

      const savedEmployee = await this.userRepository.save(employee);

      employeeInvitation.token = null;
      employeeInvitation.acceptedAt = new Date();
      await invitationRepo.save(employeeInvitation);

      await manager.getRepository(Activity).save(
        manager.getRepository(Activity).create({
          organization_id: employeeInvitation.organization_id,
          user_id: savedEmployee.id,
          type: 'employee_joined',
          description: `${fullName} accepted Google invitation and joined as ${employeeInvitation.role}`,
          metadata: { employeeId: savedEmployee.id, role: employeeInvitation.role },
        }),
      );

      return savedEmployee;
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} employee`;
  }

  update(id: number, updateEmployeeDto: AcceptInvitationDto) {
    return `This action updates a #${id} employee`;
  }

  async removeEmployee(ownerId: number, employeeId: number) {
    const owner = await this.userRepository.findOne({
      where: { id: ownerId },
    });

    if (!owner) {
      throw new UnauthorizedException('user not found');
    }

    if (owner.role !== userType.ADMIN) {
      throw new ForbiddenException('Only owner can remove am employee');
    }

    if (!owner.organization_id) {
      throw new ForbiddenException('organization not found');
    }

    if (ownerId === employeeId) {
      throw new BadRequestException('you cannot remove your own account');
    }

    const employee = await this.userRepository.findOne({
      where: {
        id: employeeId,
        organization_id: owner.organization_id,
        removed_at: IsNull(),
      },
    });

    if (!employee) {
      throw new NotFoundException('employee not found');
    }

    if (employee.role === userType.ADMIN) {
      throw new ForbiddenException('you cannot remove an owner account');
    }

    await this.dataSource.transaction((manager) =>
      archiveUser(manager, employee),
    );

    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: owner.organization_id!,
        user_id: ownerId,
        type: 'employee_removed',
        description: `removed employee "${employee.FullName || employee.email}"`,
        metadata: { employeeId, employeeName: employee.FullName, employeeEmail: employee.email },
      }),
    );

    return {
      message: 'employee remove successfully',
      employeeId: employeeId,
    };
  }
}
