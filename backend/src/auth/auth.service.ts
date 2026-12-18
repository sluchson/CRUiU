import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthUser, LoginInput } from './auth.schemas';

const invalidCredentials = () => new UnauthorizedException('Nieprawidłowy e-mail lub hasło');

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login({ email, password }: LoginInput) {
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    // Porównanie z hashem bcrypt — hasło w postaci jawnej nigdy nie trafia do bazy.
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !valid) throw invalidCredentials();

    const authUser: AuthUser = { id: user.id, email: user.email, name: user.name };
    return {
      accessToken: await this.jwt.signAsync({ sub: user.id, email: user.email, name: user.name }),
      user: authUser,
    };
  }
}
