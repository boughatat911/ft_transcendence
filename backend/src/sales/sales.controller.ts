import { Controller, Get, Post, Body, Param, Query, UseGuards } from "@nestjs/common";
import { SalesService } from "./sales.service.js";
import { QuerySalesDto } from "./dto/query-sales.dto.js";
import { CreateSaleDto, RefundSaleDto } from "./dto/create-sale.dto.js";
import { AuthGuard } from "../users/Guards/auth.guards.js";
import { CurrentUser } from "../users/Decorator/current-user.decorator.js";
import type { JWTpayloadtypes } from "../utils/types.js";
import { PermissionsGuard } from '../permissions/Guards/permissions.guard.js';
@Controller("sales")
@UseGuards(AuthGuard)
export class SalesController {
    constructor(private readonly salesService: SalesService) {}

    @Get()
	@UseGuards(PermissionsGuard('sales', 'view'))
    getSales(
        @Query() query: QuerySalesDto,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.salesService.getSales(query, payload.id);
    }

    @Get("stats")
	@UseGuards(PermissionsGuard('sales', 'view'))
    getStats(@CurrentUser() payload: JWTpayloadtypes) {
        return this.salesService.getStats(payload.id);
    }

    @Get(":id")
	@UseGuards(PermissionsGuard('sales', 'view'))
    getSaleDetails(
        @Param("id") id: string,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.salesService.getSaleDetails(id, payload.id);
    }

    @Post()
	@UseGuards(PermissionsGuard('sales', 'create'))
    createSale(
        @Body() dto: CreateSaleDto,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.salesService.createSale(dto, payload.id);
    }

    @Post(":id/refund")
	@UseGuards(PermissionsGuard('sales', 'create'))
    refundSale(
        @Param("id") id: string,
        @Body() dto: RefundSaleDto,
        @CurrentUser() payload: JWTpayloadtypes,
    ) {
        return this.salesService.refundSale(id, dto, payload.id);
    }
}