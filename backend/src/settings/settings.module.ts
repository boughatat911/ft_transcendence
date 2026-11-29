import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SettingsController } from "./settings.controller.js";
import { SettingsService } from "./settings.service.js";
import { Organization } from "../organization/entities/organization.entity.js";
import { User } from "../users/user.Entity.js";

@Module({
    imports: [TypeOrmModule.forFeature([Organization, User])],
    controllers: [SettingsController],
    providers: [SettingsService],
    exports: [SettingsService],
})
export class SettingsModule {}
