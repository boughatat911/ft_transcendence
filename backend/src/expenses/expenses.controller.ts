import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ExpensesService } from './expenses.service.js';
import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { UsersService } from '../users/users.service.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import type { JWTpayloadtypes } from '../utils/types.js';

@Controller('expenses')
@UseGuards(AuthGuard)
export class ExpensesController {
  constructor(
    private readonly expensesService: ExpensesService,
    private readonly usersService: UsersService,
  ) {}

  @Post()
  async create(
    @Body() dto: CreateExpenseDto,
    @CurrentUser() user: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(user.id);

    return this.expensesService.create(dto, organizationId);
  }
}
