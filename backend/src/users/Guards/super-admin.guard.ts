import {
    CanActivate,
    ExecutionContext,
    Injectable,
    ForbiddenException,
    UnauthorizedException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../user.Entity.js';
import { CURRENT_USER_KEY } from '../../utils/constants.js';

@Injectable()
export class SuperAdminGuard implements CanActivate {

    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {

        const request = context.switchToHttp().getRequest();

        const payload = request[CURRENT_USER_KEY];

        if (!payload?.id) {
            throw new UnauthorizedException('Authentication required');
        }

        const user = await this.userRepository.findOne({
            where: { id: payload.id },
            select: {
                id: true,
                role: true,
            },
        });

        if (!user || user.role !== 'super_admin') {
            throw new ForbiddenException('Super Admin access required');
        }

        return true;
    }
}