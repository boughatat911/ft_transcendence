import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { JWTpayloadtypes } from "../../utils/types.js";
import { CURRENT_USER_KEY } from "../../utils/constants.js";

export const CurrentUser = createParamDecorator(
    (data: unknown, context: ExecutionContext) => {
        const request = context.switchToHttp().getRequest();
        const payload: JWTpayloadtypes | null = request[CURRENT_USER_KEY];
        return payload ?? null;
    }
);