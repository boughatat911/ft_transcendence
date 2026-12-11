import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ExpensesService } from './expenses.service.js';
import { AccountingTradesService } from './accounting-trades.service.js';
import { AccountingExpensesService } from './accounting-expenses.service.js';
import { OpeningBalanceService } from './opening-balance.service.js';
import { AccountingFinancialService } from './accounting-financial.service.js';
import { AccountingCostService } from './accounting-cost.service.js';
import { StockCountService } from './stock-count.service.js';
import { AccountingStatementsService } from './accounting-statements.service.js';
import { AccountingVatService } from './accounting-vat.service.js';
import { CreateStockCountDto } from './dto/create-stock-count.dto.js';
import { CreateOpeningBalanceDto } from './dto/create-opening-balance.dto.js';
import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { CreateCostCenterDto } from './dto/create-cost-center.dto.js';
import { PayExpenseDto } from './dto/pay-expense.dto.js';
import { ListExpensesQueryDto } from './dto/list-expenses-query.dto.js';
import { UsersService } from '../users/users.service.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { PermissionsGuard } from '../permissions/Guards/permissions.guard.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import type { JWTpayloadtypes } from '../utils/types.js';

@Controller('expenses')
@UseGuards(AuthGuard)
export class ExpensesController {
  constructor(
    private readonly expensesService: ExpensesService,
    private readonly usersService: UsersService,
    private readonly accountingTradesService: AccountingTradesService,
    private readonly accountingExpensesService: AccountingExpensesService,
    private readonly openingBalanceService: OpeningBalanceService,
    private readonly accountingFinancialService: AccountingFinancialService,
    private readonly accountingCostService: AccountingCostService,
    private readonly stockCountService: StockCountService,
    private readonly accountingStatementsService: AccountingStatementsService,
    private readonly accountingVatService: AccountingVatService,
  ) {}

  // Monthly VAT declarations, one row per month.
  @Get('accounting/vat')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findVatMonths(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.accountingVatService.findVatMonths(organizationId);
  }

  @Get('accounting/vat-entries')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findVatEntries(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.accountingVatService.findVatEntries(organizationId);
  }

  @Get('categories')
  @UseGuards(PermissionsGuard('expenses', 'view'))
  async findCategories(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.expensesService.findCategories(organizationId);
  }

  @Post('categories')
  @UseGuards(PermissionsGuard('expenses', 'create'))
  async createCategory(
    @Body() dto: CreateCategoryDto,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.expensesService.createCategory(dto, organizationId, user.id);
  }

  @Get('accounting/expense-entries')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findExpenseEntries(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.accountingExpensesService.findExpenseEntries(organizationId);
  }

  @Get('accounting/opening-balance')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findOpeningBalance(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.openingBalanceService.findOne(organizationId);
  }

  @Get('accounting/statement-years')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findStatementYears(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.accountingStatementsService.findYears(organizationId);
  }

  @Get('accounting/cpc')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findCpc(@Query('year', ParseIntPipe) year: number, @CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.accountingStatementsService.findCpc(organizationId, year);
  }

  @Get('accounting/bilan')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findBilan(@Query('year', ParseIntPipe) year: number, @CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.accountingStatementsService.findBilan(organizationId, year);
  }

  @Get('accounting/stock-counts')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findStockCounts(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.stockCountService.findAll(organizationId);
  }

  @Post('accounting/stock-counts')
  @UseGuards(PermissionsGuard('accounting', 'create'))
  async createStockCount(@Body() dto: CreateStockCountDto, @CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.stockCountService.create(dto, organizationId, user.id);
  }

  @Get('accounting/inventory-value')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findInventoryValue(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.stockCountService.findInventoryValue(organizationId);
  }

  @Get('accounting/stock-entries')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findStockEntries(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.stockCountService.findStockEntries(organizationId);
  }

  @Get('accounting/cost-summary')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findCostSummary(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.accountingCostService.findCostSummary(organizationId);
  }

  // period: "2026-12" (month), "2026" (year) or empty (all time)
  @Get('accounting/break-even')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findBreakEven(@Query('period') period: string | undefined, @CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.accountingFinancialService.findBreakEven(organizationId, period || '');
  }

  @Get('accounting/financial-summary')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findFinancialSummary(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.accountingFinancialService.findFinancialSummary(organizationId);
  }

  @Get('accounting/opening-entries')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findOpeningEntries(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.openingBalanceService.findOpeningEntries(organizationId);
  }

  @Post('accounting/opening-balance')
  @UseGuards(PermissionsGuard('accounting', 'create'))
  async createOpeningBalance(@Body() dto: CreateOpeningBalanceDto, @CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.openingBalanceService.create(dto, organizationId, user.id);
  }

  @Get('accounting/fixed-assets')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findFixedAssets(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.accountingExpensesService.findFixedAssets(organizationId);
  }

  @Get('accounting/trade-entries')
  @UseGuards(PermissionsGuard('accounting', 'view'))
  async findTradeEntries(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.accountingTradesService.findTradeEntries(organizationId);
  }

  @Get('suppliers')
  @UseGuards(PermissionsGuard('expenses', 'view'))
  async findSuppliers(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.expensesService.findSuppliers(organizationId);
  }

  @Get('cost-centers')
  @UseGuards(PermissionsGuard('expenses', 'view'))
  async findCostCenters(@CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.expensesService.findCostCenters(organizationId);
  }

  @Post('cost-centers')
  @UseGuards(PermissionsGuard('expenses', 'create'))
  async createCostCenter(
    @Body() dto: CreateCostCenterDto,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.expensesService.createCostCenter(dto, organizationId, user.id);
  }

  @Get()
  @UseGuards(PermissionsGuard('expenses', 'view'))
  async findAll(@Query() query: ListExpensesQueryDto, @CurrentUser() user: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.expensesService.findAll(organizationId, query);
  }

  @Patch(':id')
  @UseGuards(PermissionsGuard('expenses', 'edit'))
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateExpenseDto,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.expensesService.update(id, dto, organizationId, user.id);
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard('expenses', 'delete'))
  @HttpCode(204)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    await this.expensesService.remove(id, organizationId, user.id);
  }

  @Patch(':id/pay')
  @UseGuards(PermissionsGuard('expenses', 'edit'))
  async markAsPaid(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: PayExpenseDto,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.expensesService.markAsPaid(id, dto, organizationId, user.id);
  }

  @Post()
  @UseGuards(PermissionsGuard('expenses', 'create'))
  async create(
    @Body() dto: CreateExpenseDto,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.expensesService.create(dto, organizationId, user.id);
  }
}
