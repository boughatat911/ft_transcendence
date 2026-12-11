import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SettingsController } from "./settings.controller.js";
import { SettingsService } from "./settings.service.js";
import { Organization } from "../organization/entities/organization.entity.js";
import { User } from "../users/user.Entity.js";
import { Activity } from "../recent-activities/entities/recent-activity.entity.js";

@Module({
    imports: [TypeOrmModule.forFeature([Organization, User, Activity])],
    controllers: [SettingsController],
    providers: [SettingsService],
    exports: [SettingsService],
})
export class SettingsModule {}
