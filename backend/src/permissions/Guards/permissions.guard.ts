import {
    Injectable,
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    UnauthorizedException,
    mixin,
} from "@nestjs/common";

import type { Type } from "@nestjs/common";

import { PermissionsService } from "../permissions.service.js";

export function PermissionsGuard(section: string, action: string) : Type<CanActivate> {

    @Injectable()
    class PermissionGuard implements CanActivate {

        constructor(
            private readonly permissionsService: PermissionsService,
        ) {}

        async canActivate(
            context: ExecutionContext,
        ): Promise<boolean> {

            const request = context.switchToHttp().getRequest();

            const user = request.user;

            if (!user || !Number.isInteger(user.id) || user.id <= 0) {
                throw new UnauthorizedException(
                    "User not authenticated"
                );
            }

            if (await this.permissionsService.isAdmin(user.id)) {
                return true;
            }

            const hasPerm =
                await this.permissionsService.hasPermission(
                    user.id,
                    section,
                    action,
                );

            if (!hasPerm) {
                throw new ForbiddenException(
                    `You cannot ${action} in ${section}`
                );
            }

            return true;
        }
    }

    return mixin(PermissionGuard);
}