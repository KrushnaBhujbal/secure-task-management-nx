import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { TaskEntity, TaskStatus } from '../db/entities/task.entity';
import { OrganizationEntity } from '../db/entities/organization.entity';
import { Role } from '../app/auth/rbac/roles.decorator';

import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

type AuthedUser = {
  userId: string;
  email: string;
  orgId: string;
  role: Role;
};

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(TaskEntity)
    private readonly taskRepo: Repository<TaskEntity>,

    @InjectRepository(OrganizationEntity)
    private readonly orgRepo: Repository<OrganizationEntity>,
  ) {}

  /**
   * 2-level org hierarchy:
   * - Viewer: only own org
   * - Admin/Owner: own org + direct children
   *
   * IMPORTANT: This assumes OrganizationEntity has `parentId` for hierarchy.
   * If your column is named differently (e.g., parentOrgId), change it here.
   */
  private async getAccessibleOrgIds(user: AuthedUser): Promise<string[]> {
    if (user.role === Role.VIEWER) return [user.orgId];

    const children = await this.orgRepo.find({
      where: { parentId: user.orgId } as any, // adjust if your field name differs
      select: { id: true } as any,
    });

    return [user.orgId, ...children.map((c: any) => c.id)];
  }

  async create(dto: CreateTaskDto, user: AuthedUser) {
    // Defensive: controller already blocks Viewer, but keep service secure.
    if (user.role === Role.VIEWER) throw new ForbiddenException('Viewer cannot create tasks');

    const task = this.taskRepo.create({
      title: dto.title,
      description: dto.description ?? null,
      category: dto.category ?? 'Work',
      status: (dto as any).status ?? TaskStatus.TODO, // if your DTO supports status
      order: (dto as any).order ?? 0, // if your DTO supports order
      orgId: user.orgId, // create in user's org by default (safe)
      createdByUserId: user.userId,
    });

    return this.taskRepo.save(task);
  }

  async list(user: AuthedUser) {
    const accessibleOrgIds = await this.getAccessibleOrgIds(user);

    return this.taskRepo.find({
      where: { orgId: In(accessibleOrgIds) },
      order: { order: 'ASC' },
    });
  }

  async update(id: string, dto: UpdateTaskDto, user: AuthedUser) {
    if (user.role === Role.VIEWER) throw new ForbiddenException('Viewer cannot update tasks');

    const accessibleOrgIds = await this.getAccessibleOrgIds(user);

    const task = await this.taskRepo.findOne({
      where: { id, orgId: In(accessibleOrgIds) },
    });

    if (!task) throw new NotFoundException('Task not found or not accessible');

    Object.assign(task, {
      ...dto,
      description: dto.description ?? task.description,
    });

    return this.taskRepo.save(task);
  }

  async remove(id: string, user: AuthedUser) {
    if (user.role === Role.VIEWER) throw new ForbiddenException('Viewer cannot delete tasks');

    const accessibleOrgIds = await this.getAccessibleOrgIds(user);

    const task = await this.taskRepo.findOne({
      where: { id, orgId: In(accessibleOrgIds) },
    });

    if (!task) throw new NotFoundException('Task not found or not accessible');

    await this.taskRepo.remove(task);
    return { ok: true };
  }
}
