import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';

import { JwtAuthGuard } from '../app/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../app/auth/rbac/roles.guard';
import { Role, Roles } from '../app/auth/rbac/roles.decorator';

import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

type AuthedUser = {
  userId: string;
  email: string;
  orgId: string;
  role: Role;
};

@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  // Admin/Owner (Owner inherits Admin via RolesGuard)
  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateTaskDto, @Req() req: Request) {
    const u = req.user as AuthedUser;
    return this.tasks.create(dto, u);
  }

  // Viewer can list (Admin/Owner can too because of inheritance)
  @Get()
  @Roles(Role.VIEWER)
  list(@Req() req: Request) {
    const u = req.user as AuthedUser;
    return this.tasks.list(u);
  }

  // Admin/Owner
  @Put(':id')
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto, @Req() req: Request) {
    const u = req.user as AuthedUser;
    return this.tasks.update(id, dto, u);
  }

  // Admin/Owner
  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string, @Req() req: Request) {
    const u = req.user as AuthedUser;
    return this.tasks.remove(id, u);
  }
}
