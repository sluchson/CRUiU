import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Request, Response } from 'express';
import { ZodError } from 'zod';

export type HttpError = {
  status: number;
  message: string;
  details?: Array<{ field: string; message: string }>;
};

const uniqueMessages: Record<string, string> = {
  serialNumber: 'Podany numer seryjny jest już zajęty',
  email: 'Podany adres e-mail jest już zajęty',
  name: 'Podana nazwa jest już zajęta',
};

type UniqueMeta = {
  target?: string[] | string;
  driverAdapterError?: { cause?: { constraint?: { fields?: string[] } } };
};

/** Nazwy pól z błędu unikalności (różne sterowniki opisują je w różnych miejscach). */
const uniqueFields = (meta: UniqueMeta = {}): string[] =>
  ([] as string[])
    .concat(meta.target ?? [], meta.driverAdapterError?.cause?.constraint?.fields ?? [])
    .map((field) => field.replace(/"/g, ''));

const uniqueMessage = (meta?: UniqueMeta): string =>
  uniqueFields(meta)
    .flatMap((field) => Object.entries(uniqueMessages).filter(([key]) => field.includes(key)))
    .map(([, message]) => message)[0] ?? 'Podana wartość jest już zajęta';

/** Kody błędów Prismy => odpowiedź HTTP. Tablica zamiast łańcucha instrukcji if. */
const prismaErrors: Record<string, (e: Prisma.PrismaClientKnownRequestError) => HttpError> = {
  P2002: (e) => ({ status: HttpStatus.CONFLICT, message: uniqueMessage(e.meta as UniqueMeta | undefined) }),
  P2003: () => ({
    status: HttpStatus.CONFLICT,
    message: 'Powiązany rekord nie istnieje lub jest nadal używany',
  }),
  P2025: () => ({ status: HttpStatus.NOT_FOUND, message: 'Nie znaleziono rekordu' }),
};

/** Komunikat z odpowiedzi Nest: tekst, obiekt z `message` (tekst lub lista tekstów). */
const messageOf = (body: string | object, fallback: string): string =>
  typeof body === 'string'
    ? body
    : [(body as { message?: string | string[] }).message ?? fallback].flat().join(', ');

const fromHttpException = (e: HttpException): HttpError => ({
  status: e.getStatus(),
  message: messageOf(e.getResponse(), e.message),
});

const fromZodError = (e: ZodError): HttpError => ({
  status: HttpStatus.BAD_REQUEST,
  message: 'Niepoprawne dane wejściowe',
  details: e.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
});

const internalError: HttpError = {
  status: HttpStatus.INTERNAL_SERVER_ERROR,
  message: 'Wewnętrzny błąd serwera',
};

/** Czysta funkcja: dowolny wyjątek => opis odpowiedzi HTTP. */
export const toHttpError = (exception: unknown): HttpError =>
  exception instanceof HttpException
    ? fromHttpException(exception)
    : exception instanceof ZodError
      ? fromZodError(exception)
      : exception instanceof Prisma.PrismaClientKnownRequestError
        ? (prismaErrors[exception.code]?.(exception) ?? internalError)
        : internalError;

@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const { status, message, details } = toHttpError(exception);

    if (status >= 500) this.logger.error(exception);

    ctx
      .getResponse<Response>()
      .status(status)
      .json({
        statusCode: status,
        message,
        ...(details ? { details } : {}),
        path: request.url,
        timestamp: new Date().toISOString(),
      });
  }
}
