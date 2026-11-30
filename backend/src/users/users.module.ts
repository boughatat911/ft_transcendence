import { Global, Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.Entity.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthProvider } from './auth.provider.js';
import { MailModule } from '../mail/mail.module.js';

/**
 * UserService is the mainProvide, we can use it in externel 
 * authprovider is internal , is like a childe of Userservice
 * 
 */
@Global()
@Module({
  controllers: [UsersController],
  providers: [UsersService, AuthProvider],
  exports: [UsersService, TypeOrmModule],
  imports : [
    MailModule,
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
    })
  ]
})
export class UsersModule {}
