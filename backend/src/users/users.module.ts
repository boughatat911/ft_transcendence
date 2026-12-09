import { Global, Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.Entity.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthProvider } from './auth.provider.js';
import { MailModule } from '../mail/mail.module.js';
import { Googlestrategy } from './googleAuth/google.strategy.js';
import { PassportModule } from '@nestjs/passport';
import { EmployeeModule } from '../employee/employee.module.js';
import { CloudinaryService } from './cloudinary/cloudinary.service.js';
import { OptionalAuthGuard } from './Guards/auth.guards.js';

/**
 * UserService is the mainProvide, we can use it in externel 
 * authprovider is internal , is like a childe of Userservice
 * 
 */
@Global()
@Module({
  controllers: [UsersController],
  providers: [UsersService, AuthProvider, Googlestrategy, CloudinaryService, OptionalAuthGuard,],
  exports: [UsersService, TypeOrmModule],
  imports: [
    MailModule,
    EmployeeModule,
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: config.get<number>('JWT_EXPIRE_IN'),
        },
      }),
    }),
    PassportModule.register({ session: false }) //// 
  ]
})
export class UsersModule { }
