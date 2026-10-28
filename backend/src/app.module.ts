import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from './users/user.Entity.js';

@Module({
  imports: [ 
            UsersModule, 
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
                    entities : [User]
                }
              }
             
            }),
            ConfigModule.forRoot({
              isGlobal : true,
              envFilePath : '.env'
            }) 
          ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
