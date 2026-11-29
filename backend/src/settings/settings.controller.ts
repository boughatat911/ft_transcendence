import { Controller, Get, Put, Body, UseGuards } from "@nestjs/common";
import { SettingsService } from "./settings.service.js";
import { UpdateSettingsDto } from "./dto/update-settings.dto.js";
import { UpdateAccountDto, ChangePasswordDto } from "./dto/update-account.dto.js";
import { AuthGuard } from "../users/Guards/auth.guards.js";
import { CurrentUser } from "../users/Decorator/current-user.decorator.js";
import type { JWTpayloadtypes } from "../utils/types.js";

@Controller("settings")
@UseGuards(AuthGuard)
export class SettingsController {
    constructor(private readonly settingsService: SettingsService) {}

    @Get()
    getSettings(@CurrentUser() payload: JWTpayloadtypes) {
        return this.settingsService.getSettings(payload.id);
    }

    @Put()
    updateSettings(
        @CurrentUser() payload: JWTpayloadtypes,
        @Body() dto: UpdateSettingsDto,
    ) {
        return this.settingsService.updateSettings(payload.id, dto);
    }

    @Get("team")
    getTeam(@CurrentUser() payload: JWTpayloadtypes) {
        return this.settingsService.getTeam(payload.id);
    }

    @Put("account")
    updateAccount(
        @CurrentUser() payload: JWTpayloadtypes,
        @Body() dto: UpdateAccountDto,
    ) {
        return this.settingsService.updateAccount(payload.id, dto);
    }

    @Put("password")
    changePassword(
        @CurrentUser() payload: JWTpayloadtypes,
        @Body() dto: ChangePasswordDto,
    ) {
        return this.settingsService.changePassword(payload.id, dto);
    }
}
