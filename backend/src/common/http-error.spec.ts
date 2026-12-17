import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { toHttpError } from './http-error';

const prismaError = (code: string, meta?: Record<string, unknown>) =>
  new Prisma.PrismaClientKnownRequestError('błąd', { code, clientVersion: 'test', meta });

describe('toHttpError', () => {
  it('przepuszcza wyjątki HTTP z ich kodem i komunikatem', () => {
    expect(toHttpError(new NotFoundException('Brak'))).toEqual({ status: 404, message: 'Brak' });
    expect(toHttpError(new ConflictException('Konflikt'))).toEqual({ status: 409, message: 'Konflikt' });
  });

  it('zamienia błąd Zod na 400 z listą pól', () => {
    const result = z.object({ email: z.email('Zły e-mail') }).safeParse({ email: 'x' });
    expect(toHttpError(result.error)).toEqual({
      status: 400,
      message: 'Niepoprawne dane wejściowe',
      details: [{ field: 'email', message: 'Zły e-mail' }],
    });
  });

  it('zamienia naruszenie unikalności na 409 z czytelną nazwą pola', () => {
    expect(toHttpError(prismaError('P2002', { target: ['serialNumber'] }))).toEqual({
      status: 409,
      message: 'Podany numer seryjny jest już zajęty',
    });
  });

  it('rozpoznaje pole także w formacie sterownika (driver adapter) i nazwie indeksu', () => {
    const adapterMeta = { driverAdapterError: { cause: { constraint: { fields: ['"email"'] } } } };
    expect(toHttpError(prismaError('P2002', adapterMeta)).message).toBe(
      'Podany adres e-mail jest już zajęty',
    );
    expect(toHttpError(prismaError('P2002', { target: 'Department_name_key' })).message).toBe(
      'Podana nazwa jest już zajęta',
    );
    expect(toHttpError(prismaError('P2002')).message).toBe('Podana wartość jest już zajęta');
  });

  it('zwraca 500 dla nieznanych błędów', () => {
    expect(toHttpError(new Error('boom')).status).toBe(500);
    expect(toHttpError(prismaError('P9999')).status).toBe(500);
  });
});
