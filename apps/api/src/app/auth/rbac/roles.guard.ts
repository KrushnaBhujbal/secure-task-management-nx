import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, Role } from './roles.decorator';

const ROLE_ORDER: Role[] = [Role.VIEWER, Role.ADMIN, Role.OWNER];

function roleRank(role: Role): number {
  return ROLE_ORDER.indexOf(role);
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!requiredRoles || requiredRoles.length === 0) return true;

    const req = context.switchToHttp().getRequest();
    const user = req.user as { role?: Role } | undefined;

    if (!user?.role) return false;

    const userRank = roleRank(user.role);
    if (userRank === -1) return false;

    // Allow if user is at least one of the required roles (inheritance)
    return requiredRoles.some((required) => {
      const requiredRank = roleRank(required);
      return requiredRank !== -1 && userRank >= requiredRank;
    });
  }
}
