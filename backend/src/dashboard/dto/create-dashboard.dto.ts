import { IsIn } from "class-validator";

export class DashboardQueryDto {
    @IsIn(['week', 'month', '3-months', 'year'], {
        message: 'period must be either, month, 3-months or year',
    })
    period: string;
}
