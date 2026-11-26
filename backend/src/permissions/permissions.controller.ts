import { Controller, Get, Param, ParseEnumPipe, Req, UnauthorizedException } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { updatePermissionDto } from './dto/update-permission.dto';
import { userType } from '../utils/enums';
import { CURRENT_USER_KEY } from '../utils/constants';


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
    getPermission(
        @Req() req: AuthenticatedRequest,
        @Param("role", new ParseEnumPipe(userType))
        role: userType,
    ) {
        const user = req[CURRENT_USER_KEY];
        if (!user) {
            throw new UnauthorizedException("user not found");
        }
        return this.permissionService.getPermission(user.id, role);
    }
}
