import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationEntity } from './entities/organization.entity';
import { UserEntity } from './entities/user.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { TaskEntity } from './entities/task.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrganizationEntity,
      UserEntity,
      UserRoleEntity,
      TaskEntity,
    ]),
  ],
  exports: [TypeOrmModule],
})
export class DbModule {}
