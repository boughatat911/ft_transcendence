import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PurchasesController } from "./purchases.controller.js";
import { PurchasesService } from "./purchases.service.js";
import { Purchase } from "./entities/purchase.entity.js";
import { PurchaseItem } from "./entities/purchase-item.entity.js";
import { Supplier } from "../inventory/entities/supplier.entity.js";
import { User } from "../users/user.Entity.js";
import { Sale } from "../sales/entities/sale.entity.js";
import { Activity } from "../recent-activities/entities/recent-activity.entity.js";
import { InventoryModule } from "../inventory/inventory.module.js";
import { PermissionsModule } from "../permissions/permissions.module.js";

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Purchase,
            PurchaseItem,
            Supplier,
            User,
            Sale,
            Activity,
        ]),
        InventoryModule,
		PermissionsModule,
    ],
    controllers: [PurchasesController],
    providers: [PurchasesService],
    exports: [PurchasesService],
})
export class PurchasesModule { }
