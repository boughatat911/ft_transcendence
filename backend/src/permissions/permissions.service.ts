import { Injectable } from '@nestjs/common';
import { userType } from '../utils/enums';

@Injectable()
export class PermissionsService {

    async getPermission(ownerId: number, role: userType) {
        
    }
}
