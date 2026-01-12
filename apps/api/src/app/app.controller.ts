import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { Roles, Role } from './auth/rbac/roles.decorator';
import { RolesGuard } from './auth/rbac/roles.guard';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // Public: GET /api  (because you set app.setGlobalPrefix('api') in main.ts)
  @Get()
  getData() {
    return this.appService.getData();
  }

  // Protected: GET /api/me
  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: any) {
    return req.user; // { userId, email, role }
  }

  // Protected + RBAC: GET /api/admin-only
  @Get('admin-only')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  adminOnly() {
    return { ok: true, message: 'Welcome, admin.' };
  }
}
