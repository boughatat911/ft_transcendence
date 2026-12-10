import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from "@nestjs/common";
import { PurchasesService } from "./purchases.service.js";
import { QueryPurchasesDto, CreateSupplierDto } from "./dto/query-purchases.dto.js";
import { CreatePurchaseDto, UpdatePurchaseStatusDto } from "./dto/create-purchase.dto.js";
import { AuthGuard } from "../users/Guards/auth.guards.js";
import { CurrentUser } from "../users/Decorator/current-user.decorator.js";
import type { JWTpayloadtypes } from "../utils/types.js";
import { PermissionsModule } from "../permissions/permissions.module.js";
import { PermissionsGuard } from "../permissions/Guards/permissions.guard.js";

@Controller("purchases")
@UseGuards(AuthGuard)
export class PurchasesController {
    constructor(private readonly purchasesService: PurchasesService) {}

    @Get()
	@UseGuards(PermissionsGuard('inventory', 'view'))
    getPurchases(
        @Query() query: QueryPurchasesDto,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.purchasesService.getPurchases(query, payload.id);
    }

    @Get("stats")
	@UseGuards(PermissionsGuard('inventory', 'view'))
    getStats(@CurrentUser() payload: JWTpayloadtypes) {
        return this.purchasesService.getStats(payload.id);
    }

    @Get("chart")
	@UseGuards(PermissionsGuard('inventory', 'view'))
    getChart(@CurrentUser() payload: JWTpayloadtypes) {
        return this.purchasesService.getChart(payload.id);
    }

    @Get("top-suppliers")
	@UseGuards(PermissionsGuard('inventory', 'view'))
    getTopSuppliers(@CurrentUser() payload: JWTpayloadtypes) {
        return this.purchasesService.getTopSuppliers(payload.id);
    }

    @Get("suppliers")
	@UseGuards(PermissionsGuard('inventory', 'view'))
    getSuppliers(@CurrentUser() payload: JWTpayloadtypes) {
        return this.purchasesService.getSuppliers(payload.id);
    }

    @Get("products")
	@UseGuards(PermissionsGuard('inventory', 'view'))
    getProducts(@CurrentUser() payload: JWTpayloadtypes) {
        return this.purchasesService.getProducts(payload.id);
    }

    @Post("suppliers")
	@UseGuards(PermissionsGuard('inventory', 'create'))
    addSupplier(
        @Body() dto: CreateSupplierDto,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.purchasesService.addSupplier(dto, payload.id);
    }

    @Post()
	@UseGuards(PermissionsGuard('inventory', 'create'))	
    createPurchase(
        @Body() dto: CreatePurchaseDto,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.purchasesService.createPurchase(dto, payload.id);
    }

    @Patch(":id/status")
	@UseGuards(PermissionsGuard('inventory', 'edit'))
    updateStatus(
        @Param("id") id: string,
        @Body() dto: UpdatePurchaseStatusDto,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.purchasesService.updateStatus(id, dto.status, payload.id);
    }
}
