import { Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
    async findByEmail(email: string){
        
    }

    async create(data: {
        username: string,
        email: string,
        passwordHach: string,
    }) {

    }
}
