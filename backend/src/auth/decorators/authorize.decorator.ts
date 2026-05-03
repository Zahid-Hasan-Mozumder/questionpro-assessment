import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { AccessTokenGuard, RolesGuard } from '../guards';

export const ROLES = 'roles';
export function Authorize(...roles: string[]) {
  return applyDecorators(
    SetMetadata(ROLES, roles),
    UseGuards(AccessTokenGuard, RolesGuard),
  );
}