import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { ApiZodBody, zodPipe } from '../common/zod';
import { Public } from './auth.guard';
import { type AuthUser, type LoginInput, loginSchema } from './auth.schemas';
import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiZodBody(loginSchema)
  login(@Body(zodPipe(loginSchema)) body: LoginInput) {
    return this.auth.login(body);
  }

  @ApiBearerAuth()
  @Get('me')
  me(@Req() request: Request & { user: AuthUser }): AuthUser {
    return request.user;
  }
}
