import { SetMetadata } from "@nestjs/common";
import { userType } from "../../utils/enums.js";

export const Roles = (...roles: userType[]) => SetMetadata("roles", roles);