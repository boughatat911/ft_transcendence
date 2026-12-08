import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CaisseModule } from './caisse/caisse.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { databaseConfig } from './config/database.config.js';
import { EmployeeModule } from './employee/employee.module.js';
import { ExpensesModule } from './expenses/expenses.module.js';
import { InventoryModule } from './inventory/inventory.module.js';
import { MailModule } from './mail/mail.module.js';
import { OrganizationModule } from './organization/organization.module.js';
import { ProductModule } from './product/product.module.js';
import { SettingsModule } from './settings/settings.module.js';
import { PurchasesModule } from './purchases/purchases.module.js';
import { SalesModule } from './sales/sales.module.js';
import { StockMovementModule } from './stock-movement/stock-movement.module.js';
import { AiModule } from './ai/ai.module.js';
import { UsersModule } from './users/users.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
// import { RecentActivitiesModule } from './recent-activities/recent-activities.module.js';
import { RecentActivitiesModule } from './recent-activities/recent-activities.module.js';
import { HelpModule } from './help/help.module.js';
import { SuperAdminModule } from './super-admin/super-admin.module.js';
import { ContactModule } from './contact/contact.module.js';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.ENV_FILE ?? '../.env',
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: databaseConfig,
    }),
    UsersModule,
    EmployeeModule,
    MailModule,
    OrganizationModule,
    ExpensesModule,
    InventoryModule,
    ProductModule,
    CategoriesModule,
    StockMovementModule,
    PurchasesModule,
    CaisseModule,
    SalesModule,
    AiModule,
    DashboardModule,
    RecentActivitiesModule,
    // RecentActivitiesModule,
    HelpModule,
    SettingsModule,
    SuperAdminModule,
    ContactModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
  ],
})
export class AppModule { }