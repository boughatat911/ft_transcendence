import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Organization } from "../organization/entities/organization.entity.js";
import { User } from "../users/user.Entity.js";
import { UpdateSettingsDto } from "./dto/update-settings.dto.js";
import { UpdateAccountDto, ChangePasswordDto } from "./dto/update-account.dto.js";
import * as bcrypt from "bcrypt";

@Injectable()
export class SettingsService {
    constructor(
        @InjectRepository(Organization)
        private readonly orgRepo: Repository<Organization>,
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,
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

        // Count team members
        const teamCount = await this.userRepo.count({
            where: { organization_id: org.id },
        });

        return {
            businessName: org.organization_name || "",
            businessType: org.business_type || "cosmetics",
            phone: org.phoneNumber || "",
            city: org.city || "",
            address: org.address || "",
            language: org.language || "en",
            rtl: org.rtl ?? false,
            dateFormat: org.date_format || "DD/MM/YYYY",
            notifyLowStock: org.notify_low_stock ?? true,
            notifyDailyCaisse: org.notify_daily_caisse ?? true,
            notifyRefunds: org.notify_refunds ?? true,
            notifyWeeklyDigest: org.notify_weekly_digest ?? false,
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
            billing: {
                plan: "SellerFlow Pro Store Plan",
                price: `299 MAD / month`,
                renewsOn: "Nov 1, 2026",
                status: "Active",
            },
        };
    }

    async updateSettings(userId: number, dto: UpdateSettingsDto) {
        const { org } = await this.getUserWithOrg(userId);

        if (dto.businessName !== undefined && dto.businessName.trim() !== org.organization_name) {
            const trimmed = dto.businessName.trim();
            const existing = await this.orgRepo.findOne({ where: { organization_name: trimmed } });
            if (existing && existing.id !== org.id) {
                throw new BadRequestException("An organization with this business name already exists. Please choose a unique name.");
            }
            org.organization_name = trimmed;
        }
        if (dto.businessType !== undefined) org.business_type = dto.businessType.trim();
        if (dto.phone !== undefined) org.phoneNumber = dto.phone.trim();
        if (dto.city !== undefined) org.city = dto.city.trim();
        if (dto.address !== undefined) org.address = dto.address.trim();
        if (dto.language !== undefined) org.language = dto.language.trim();
        if (dto.rtl !== undefined) org.rtl = dto.rtl;
        if (dto.dateFormat !== undefined) org.date_format = dto.dateFormat.trim();

        if (dto.notifyLowStock !== undefined) org.notify_low_stock = dto.notifyLowStock;
        if (dto.notifyDailyCaisse !== undefined) org.notify_daily_caisse = dto.notifyDailyCaisse;
        if (dto.notifyRefunds !== undefined) org.notify_refunds = dto.notifyRefunds;
        if (dto.notifyWeeklyDigest !== undefined) org.notify_weekly_digest = dto.notifyWeeklyDigest;

        await this.orgRepo.save(org);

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
        return { message: "Account profile updated successfully", user };
    }

    async changePassword(userId: number, dto: ChangePasswordDto) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user) throw new NotFoundException("User not found");

        const isMatch = await bcrypt.compare(dto.currentPassword, user.password);
        if (!isMatch) {
            throw new BadRequestException("Current password is incorrect");
        }

        user.password = await bcrypt.hash(dto.newPassword, 12);
        await this.userRepo.save(user);

        return { message: "Password updated successfully" };
    }
}
