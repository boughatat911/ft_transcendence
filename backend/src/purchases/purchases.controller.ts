import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from "@nestjs/common";
import { PurchasesService } from "./purchases.service.js";
import { QueryPurchasesDto, CreateSupplierDto } from "./dto/query-purchases.dto.js";
import { CreatePurchaseDto, UpdatePurchaseStatusDto } from "./dto/create-purchase.dto.js";
import { AuthGuard } from "../users/Guards/auth.guards.js";
import { CurrentUser } from "../users/Decorator/current-user.decorator.js";
import type { JWTpayloadtypes } from "../utils/types.js";

@Controller("purchases")
@UseGuards(AuthGuard)
export class PurchasesController {
    constructor(private readonly purchasesService: PurchasesService) {}

    @Get()
    getPurchases(
        @Query() query: QueryPurchasesDto,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.purchasesService.getPurchases(query, payload.id);
    }

    @Get("stats")
    getStats(@CurrentUser() payload: JWTpayloadtypes) {
        return this.purchasesService.getStats(payload.id);
    }

    @Get("chart")
    getChart(@CurrentUser() payload: JWTpayloadtypes) {
        return this.purchasesService.getChart(payload.id);
    }

    @Get("top-suppliers")
    getTopSuppliers(@CurrentUser() payload: JWTpayloadtypes) {
        return this.purchasesService.getTopSuppliers(payload.id);
    }

    @Get("suppliers")
    getSuppliers(@CurrentUser() payload: JWTpayloadtypes) {
        return this.purchasesService.getSuppliers(payload.id);
    }

    @Get("products")
    getProducts(@CurrentUser() payload: JWTpayloadtypes) {
        return this.purchasesService.getProducts(payload.id);
    }

    @Post("suppliers")
    addSupplier(
        @Body() dto: CreateSupplierDto,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.purchasesService.addSupplier(dto, payload.id);
    }

    @Post()
    createPurchase(
        @Body() dto: CreatePurchaseDto,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.purchasesService.createPurchase(dto, payload.id);
    }

    @Patch(":id/status")
    updateStatus(
        @Param("id") id: string,
        @Body() dto: UpdatePurchaseStatusDto,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.purchasesService.updateStatus(id, dto.status, payload.id);
    }
}
