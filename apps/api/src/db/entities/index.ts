export { OrganizationEntity } from './organization.entity';
export { UserEntity } from './user.entity';
export { UserRoleEntity, Role } from './user-role.entity';
export { TaskEntity, TaskStatus } from './task.entity';

export const ENTITIES = [
  // Keep this list centralized
  require('./organization.entity').OrganizationEntity,
  require('./user.entity').UserEntity,
  require('./user-role.entity').UserRoleEntity,
  require('./task.entity').TaskEntity,
];
