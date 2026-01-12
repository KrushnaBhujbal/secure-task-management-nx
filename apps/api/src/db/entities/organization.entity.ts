import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Index,
} from 'typeorm';

@Entity('organizations')
export class OrganizationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'uuid', nullable: true })
  parentId!: string | null;

  @ManyToOne(() => OrganizationEntity, (org) => org.children, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  parent!: OrganizationEntity | null;

  @OneToMany(() => OrganizationEntity, (org) => org.parent)
  children!: OrganizationEntity[];
}
