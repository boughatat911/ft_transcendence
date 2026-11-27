import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { UsersModule } from './users/users.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from './users/user.Entity.js';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { MailModule } from './mail/mail.module.js';
import { EmployeeModule } from './employee/employee.module.js';
import { OrganizationModule } from './organization/organization.module.js';
import { Organization } from './organization/entities/organization.entity.js';
import { invitation } from './employee/entities/invitation.entity.js';
import { PermissionsModule } from './permissions/permissions.module.js';
import { Permission } from './permissions/entities/permission.entity.js';


@Module({
  imports: [ 
            UsersModule,
            EmployeeModule,
            MailModule, 
            TypeOrmModule.forRootAsync({
              inject: [ConfigService],
              useFactory : (config : ConfigService) => {
                return {
                    type : 'postgres',
                    database : config.get<string>("POSTGRES_DB"),
                    username : config.get<string>("POSTGRES_USER"),
                    password : config.get<string>("POSTGRES_PASSWORD"),
                    port : config.get<number>("POSTGRES_PORT"),
                    host : 'localhost',
                    synchronize : true, //only in development
                    entities : [User, Organization, invitation, Permission]
                }
              }
             
            }),
            ConfigModule.forRoot({
              isGlobal : true,
              envFilePath : '.env'
            }),
            OrganizationModule,
            PermissionsModule, 
          ],
  providers: [
      {
        provide: APP_INTERCEPTOR,
        useClass: ClassSerializerInterceptor
      }
  ],
})
export class AppModule {}
