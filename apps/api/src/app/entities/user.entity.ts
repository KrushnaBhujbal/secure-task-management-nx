import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export type UserRole = 'Owner' | 'Admin' | 'Viewer';

@Entity({ name: 'users' })
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'text', unique: true })
  email!: string;

  @Column({ type: 'text' })
  passwordHash!: string;

  // Default Viewer for least privilege
  @Column({ type: 'text', default: 'Viewer' })
  role!: UserRole;

  // You already use orgId in AuthService, so ensure it exists here.
  // If it already exists in your real file, keep it as-is.
  @Column({ type: 'uuid' })
  orgId!: string;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
