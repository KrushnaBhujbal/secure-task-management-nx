import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { OrganizationEntity } from '../entities/organization.entity';
import { UserEntity } from '../entities/user.entity';
import { UserRoleEntity, Role } from '../entities/user-role.entity';
import { TaskEntity, TaskStatus } from '../entities/task.entity';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(OrganizationEntity)
    private readonly orgRepo: Repository<OrganizationEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(UserRoleEntity)
    private readonly userRoleRepo: Repository<UserRoleEntity>,
    @InjectRepository(TaskEntity)
    private readonly taskRepo: Repository<TaskEntity>
  ) {}

  async seed() {
    this.logger.log('Seeding database...');

    // Prevent duplicate seeding
    const existing = await this.userRepo.findOne({ where: { email: 'owner@example.com' } });
    if (existing) {
      this.logger.log('Seed already exists, skipping.');
      return { skipped: true };
    }

    // Orgs
    const parentOrg = this.orgRepo.create({ name: 'Org P', parentId: null });
    await this.orgRepo.save(parentOrg);

    const childOrg = this.orgRepo.create({ name: 'Org C', parentId: parentOrg.id, parent: parentOrg });
    await this.orgRepo.save(childOrg);

    // Users (all located in child org for simplicity)
    const password = 'Password123!';
    const hash = await bcrypt.hash(password, 10);

    const owner = await this.userRepo.save(
      this.userRepo.create({ email: 'owner@example.com', passwordHash: hash, orgId: childOrg.id, org: childOrg })
    );

    const admin = await this.userRepo.save(
      this.userRepo.create({ email: 'admin@example.com', passwordHash: hash, orgId: childOrg.id, org: childOrg })
    );

    const viewer = await this.userRepo.save(
      this.userRepo.create({ email: 'viewer@example.com', passwordHash: hash, orgId: childOrg.id, org: childOrg })
    );

    // Roles:
    // Owner has OWNER in parent org => inherits to child org later via RBAC logic
    await this.userRoleRepo.save(
      this.userRoleRepo.create({ userId: owner.id, orgId: parentOrg.id, role: Role.OWNER })
    );

    // Admin has ADMIN in child org
    await this.userRoleRepo.save(
      this.userRoleRepo.create({ userId: admin.id, orgId: childOrg.id, role: Role.ADMIN })
    );

    // Viewer has VIEWER in child org
    await this.userRoleRepo.save(
      this.userRoleRepo.create({ userId: viewer.id, orgId: childOrg.id, role: Role.VIEWER })
    );

    // Tasks in child org
    const tasks = [
      this.taskRepo.create({
        title: 'Setup project structure',
        description: 'Nx monorepo apps/libs layout',
        category: 'Work',
        status: TaskStatus.DONE,
        order: 0,
        orgId: childOrg.id,
        createdByUserId: owner.id,
      }),
      this.taskRepo.create({
        title: 'Implement RBAC',
        description: 'Roles + org scoping',
        category: 'Work',
        status: TaskStatus.IN_PROGRESS,
        order: 1,
        orgId: childOrg.id,
        createdByUserId: admin.id,
      }),
      this.taskRepo.create({
        title: 'Buy groceries',
        description: 'Milk, eggs, fruits',
        category: 'Personal',
        status: TaskStatus.TODO,
        order: 2,
        orgId: childOrg.id,
        createdByUserId: viewer.id,
      }),
    ];

    await this.taskRepo.save(tasks);

    this.logger.log('Seed complete');
    return {
      skipped: false,
      users: ['owner@example.com', 'admin@example.com', 'viewer@example.com'],
      password,
      orgs: [parentOrg.name, childOrg.name],
    };
  }
}
