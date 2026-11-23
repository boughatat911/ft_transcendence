import { BadRequestException } from '@nestjs/common';

// Replace with the authenticated organization when the auth module lands.
export const CURRENT_ORGANIZATION_ID = 1;

export function checkOrganization(id?: number) {
  if (id !== undefined && id !== CURRENT_ORGANIZATION_ID) {
    throw new BadRequestException('Invalid organization for this workspace');
  }
}
