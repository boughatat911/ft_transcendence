import { Body, Controller, Get, Param, ParseEnumPipe, Put, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { PermissionsService } from './permissions.service.js';
import { updatePermissionDto } from './dto/update-permission.dto.js';
import { userType } from '../utils/enums.js';
import { CURRENT_USER_KEY } from '../utils/constants.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';


interface AuthenticatedRequest extends Request {
      user: {
        id: number;
        usertype: string;
      };
}

@Controller('permissions')
export class PermissionsController {

    constructor(
        private readonly permissionService: PermissionsService,

    ) {}

    @Get(":role")
    @UseGuards(AuthGuard)
    getPermission(
        @Req() req: AuthenticatedRequest,
        @Param("role", new ParseEnumPipe(userType))
        role: userType,
    ) {
        const user = req[CURRENT_USER_KEY];
        // console.log("CURRENT_USER_KEY:", CURRENT_USER_KEY);
        // console.log("Authenticated user:", user);
        // console.log("User ID:", user?.id);
        
        
        // console.log("Controller reached");
        // console.log("User ID:", user?.id);
        if (!user) {
            throw new UnauthorizedException("user not found");
        }

        // console.log("Authenticated user:", user);
        // console.log("User ID:", user.id);
        // console.log("user type:", user.usertype);
        return this.permissionService.getPermissions(user.id, role);
    }

    @Put()
    @UseGuards(AuthGuard)
    updatePermissions(
        @Req() req: AuthenticatedRequest,
        @Body() dto: updatePermissionDto,
    )
    {
        const user = req[CURRENT_USER_KEY];
        if (!user){
            throw new UnauthorizedException("user not authenticated");
        }

        return this.permissionService.updatePermissions(user.id, dto);
    }
}
