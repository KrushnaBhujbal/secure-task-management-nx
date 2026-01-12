import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

import { UserEntity } from '../../db/entities/user.entity';
import { OrganizationEntity } from '../../db/entities/organization.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepo: Repository<UserEntity>,

    @InjectRepository(OrganizationEntity)
    private readonly orgRepo: Repository<OrganizationEntity>,

    private readonly jwt: JwtService

    
  ) {}

  private resolveHighestRole(user: UserEntity): 'Owner' | 'Admin' | 'Viewer' {
  const assigned = (user.roles ?? []).map((r: any) => r.role);

  if (assigned.includes('Owner')) return 'Owner';
  if (assigned.includes('Admin')) return 'Admin';
  return 'Viewer';
}


  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();

    const existing = await this.usersRepo.findOne({ where: { email } });
    if (existing) throw new ConflictException('Email already registered');

    // Prefer Org C for dev; otherwise fall back to first org
    const org =
      (await this.orgRepo.findOne({ where: { name: 'Org C' } })) ??
      (await this.orgRepo.find({ take: 1 }).then((rows) => rows[0]));

    if (!org) {
      throw new ConflictException('No organization exists. Run seed first.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = this.usersRepo.create({
      email,
      passwordHash,
      orgId: org.id,
    });

   const saved = await this.usersRepo.save(user);

const savedWithRoles = await this.usersRepo.findOne({
  where: { id: saved.id },
  relations: { roles: true },
});

return {
  id: saved.id,
  email: saved.email,
  orgId: saved.orgId,
  token: await this.signToken(savedWithRoles ?? saved),
};

  }

async login(dto: LoginDto) {
  const email = dto.email.trim().toLowerCase();

  const user = await this.usersRepo.findOne({
    where: { email },
    relations: { roles: true }, // ✅ load roles
  });

  if (!user) throw new UnauthorizedException('Invalid credentials');

  const ok = await bcrypt.compare(dto.password, user.passwordHash);
  if (!ok) throw new UnauthorizedException('Invalid credentials');

  return {
    id: user.id,
    email: user.email,
    orgId: user.orgId,
    token: await this.signToken(user),
  };
}

private async signToken(user: UserEntity) {
  const role = this.resolveHighestRole(user);

  return this.jwt.signAsync({
    sub: user.id,
    email: user.email,
    orgId: user.orgId,
    role, 
  });
}
}
