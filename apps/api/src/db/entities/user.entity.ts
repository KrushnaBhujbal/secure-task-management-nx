import {
  Column,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrganizationEntity } from './organization.entity';
import { UserRoleEntity } from './user-role.entity';
import { TaskEntity } from './task.entity';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'text' })
  email!: string;

  @Column({ type: 'text' })
  passwordHash!: string;

  @Column({ type: 'uuid' })
  orgId!: string;

  @ManyToOne(() => OrganizationEntity, { onDelete: 'RESTRICT' })
  org!: OrganizationEntity;

  @OneToMany(() => UserRoleEntity, (ur) => ur.user)
  roles!: UserRoleEntity[];

  @OneToMany(() => TaskEntity, (t) => t.createdBy)
  createdTasks!: TaskEntity[];
}
