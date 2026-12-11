import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Organization } from "../organization/entities/organization.entity.js";
import { User } from "../users/user.Entity.js";
import { UpdateSettingsDto } from "./dto/update-settings.dto.js";
import { UpdateAccountDto, ChangePasswordDto } from "./dto/update-account.dto.js";
import { Activity } from "../recent-activities/entities/recent-activity.entity.js";
import * as bcrypt from "bcrypt";

@Injectable()
export class SettingsService {
    constructor(
        @InjectRepository(Organization)
        private readonly orgRepo: Repository<Organization>,
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,
        @InjectRepository(Activity)
        private readonly activityRepo: Repository<Activity>,
    ) {}

    private async getUserWithOrg(userId: number): Promise<{ user: User; org: Organization }> {
        const user = await this.userRepo.findOne({
            where: { id: userId },
            relations: { organization: true },
        });
        if (!user || !user.organization_id) {
            throw new ForbiddenException("Organization not found for this user");
        }

        const org = await this.orgRepo.findOne({ where: { id: user.organization_id as number } });
        if (!org) {
            throw new NotFoundException("Organization not found");
        }

        return { user, org };
    }

    async getSettings(userId: number) {
        const { user, org } = await this.getUserWithOrg(userId);

        const teamCount = await this.userRepo.count({
            where: { organization_id: org.id },
        });

        return {
            businessName: org.organization_name || "",
            phone: org.phoneNumber || "",
            city: org.city || "",
            address: org.address || "",
            language: org.language || "en",
            account: {
                id: user.id,
                fullName: user.FullName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                role: user.role,
            },
            team: {
                memberCount: teamCount,
            },
        };
    }

	async updateSettings(userId: number, dto: UpdateSettingsDto) {
		const { user, org } = await this.getUserWithOrg(userId);
	
		if (org.ownerUserId !== user.id) {
			throw new ForbiddenException(
				'Only the organization owner can update business settings',
			);
		}

        if (dto.businessName !== undefined && dto.businessName.trim() !== org.organization_name) {
            const trimmed = dto.businessName.trim();
            const existing = await this.orgRepo.findOne({ where: { organization_name: trimmed } });
            if (existing && existing.id !== org.id) {
                throw new BadRequestException("An organization with this business name already exists. Please choose a unique name.");
            }
            org.organization_name = trimmed;
        }
        if (dto.phone !== undefined) org.phoneNumber = dto.phone.trim();
        if (dto.city !== undefined) org.city = dto.city.trim();
        if (dto.address !== undefined) org.address = dto.address.trim();
        if (dto.language !== undefined) org.language = dto.language.trim();

        await this.orgRepo.save(org);

        await this.activityRepo.save(
            this.activityRepo.create({
                organization_id: org.id,
                user_id: userId,
                type: 'settings_updated',
                description: `updated organization settings`,
                metadata: {
                    fields: Object.keys(dto).filter((k) => (dto as Record<string, unknown>)[k] !== undefined),
                },
            }),
        );

        return {
            message: "Settings saved successfully",
            settings: await this.getSettings(userId),
        };
    }

    async getTeam(userId: number) {
        const { org } = await this.getUserWithOrg(userId);
        const members = await this.userRepo.find({
            where: { organization_id: org.id },
            order: { createDat: "ASC" },
        });

        const avatarColors = ["green", "sky", "amber", "indigo"] as const;

        return members.map((m, idx) => ({
            id: m.id,
            name: m.FullName || "Team Member",
            role: m.role,
            email: m.email,
            phone: m.phoneNumber,
            color: avatarColors[idx % avatarColors.length],
            active: m.isAccountVerified,
        }));
    }

    async updateAccount(userId: number, dto: UpdateAccountDto) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user) throw new NotFoundException("User not found");

        if (dto.fullName) user.FullName = dto.fullName.trim();
        if (dto.phoneNumber) user.phoneNumber = dto.phoneNumber.trim();
        if (dto.email && dto.email !== user.email) {
            const existing = await this.userRepo.findOne({ where: { email: dto.email } });
            if (existing && existing.id !== user.id) {
                throw new BadRequestException("Email already in use");
            }
            user.email = dto.email.trim();
        }

        await this.userRepo.save(user);

        if (user.organization_id) {
            await this.activityRepo.save(
                this.activityRepo.create({
                    organization_id: user.organization_id,
                    user_id: userId,
                    type: 'account_updated',
                    description: `updated account profile`,
                    metadata: {
                        fields: Object.keys(dto).filter((k) => (dto as Record<string, unknown>)[k] !== undefined),
                    },
                }),
            );
        }

        return { message: "Account profile updated successfully", user };
    }

    async changePassword(userId: number, dto: ChangePasswordDto) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user || !user.password) throw new NotFoundException("User not found");

        const isMatch = await bcrypt.compare(dto.currentPassword, user.password);
        if (!isMatch) {
            throw new BadRequestException("Current password is incorrect");
        }

        user.password = await bcrypt.hash(dto.newPassword, 12);
        await this.userRepo.save(user);

        if (user.organization_id) {
            await this.activityRepo.save(
                this.activityRepo.create({
                    organization_id: user.organization_id,
                    user_id: userId,
                    type: 'password_changed',
                    description: `changed account password`,
                    metadata: {},
                }),
            );
        }

        return { message: "Password updated successfully" };
    }
}
