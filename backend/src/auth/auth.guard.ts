import {
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { AuthUser } from './auth.schemas';

const IS_PUBLIC = 'isPublic';

/** Oznacza endpoint jako dostępny bez logowania. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

const bearerToken = (request: Request): string | undefined => {
  const [scheme, token] = request.headers.authorization?.split(' ') ?? [];
  return scheme === 'Bearer' ? token : undefined;
};

/** Globalny guard: każdy endpoint wymaga ważnego tokenu JWT, chyba że jest oznaczony @Public(). */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const token = bearerToken(request);
    if (!token) throw new UnauthorizedException('Wymagane logowanie');

    try {
      const payload = await this.jwt.verifyAsync<{ sub: number; email: string; name: string }>(token);
      request.user = { id: payload.sub, email: payload.email, name: payload.name };
      return true;
    } catch {
      throw new UnauthorizedException('Sesja wygasła — zaloguj się ponownie');
    }
  }
}
