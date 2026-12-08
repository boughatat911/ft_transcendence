import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../users/user.Entity.js';
import { userType } from '../../utils/enums.js';

@Injectable()
export class SuperAdminSeeder implements OnApplicationBootstrap {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    async onApplicationBootstrap() {
        const email = process.env.SUPER_ADMIN_EMAIL;
        const password = process.env.SUPER_ADMIN_PASSWORD;

        if (!email || !password) {
            console.warn('Super Admin credentials are not configured.');
            return;
        }

        const existingUser = await this.userRepository.findOne({
            where: { email },
        });

        if (existingUser) {
            console.log('Super Admin already exists.');
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const superAdmin = this.userRepository.create({
            FullName: 'Super Admin',
            email,
            password: hashedPassword,
            role: userType.SUPER_ADMIN,
            organization_id: null,
            isAccountVerified: true,
        });

        await this.userRepository.save(superAdmin);

        console.log('Super Admin account created successfully.');
    }
}