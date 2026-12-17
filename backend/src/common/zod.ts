import { applyDecorators, Injectable, PipeTransform } from '@nestjs/common';
import { ApiBody, ApiQuery } from '@nestjs/swagger';
import type { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { z } from 'zod';

/** Waliduje i przekształca dane wejściowe schematem Zod. Błąd obsługuje globalny filtr. */
@Injectable()
export class ZodValidationPipe<S extends z.ZodType> implements PipeTransform {
  constructor(private readonly schema: S) {}

  transform(value: unknown): z.output<S> {
    return this.schema.parse(value);
  }
}

/** Skrót: walidacja schematem jako funkcja zwracająca pipe. */
export const zodPipe = <S extends z.ZodType>(schema: S) => new ZodValidationPipe(schema);

type JsonSchema = SchemaObject & { properties?: Record<string, SchemaObject>; required?: string[] };

/** Schemat JSON (OpenAPI) wygenerowany ze schematu Zod, bez pola `$schema`. */
const toJsonSchema = (schema: z.ZodType): JsonSchema =>
  Object.fromEntries(
    Object.entries(z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' })).filter(
      ([key]) => key !== '$schema',
    ),
  ) as JsonSchema;

/** Dokumentacja Swagger body wygenerowana z tego samego schematu, który waliduje dane. */
export const ApiZodBody = (schema: z.ZodType) => ApiBody({ schema: toJsonSchema(schema) });

/** Dokumentacja Swagger parametrów zapytania wygenerowana ze schematu Zod. */
export const ApiZodQuery = (schema: z.ZodType) => {
  const json = toJsonSchema(schema);
  return applyDecorators(
    ...Object.entries(json.properties ?? {}).map(([name, property]) =>
      ApiQuery({ name, required: false, schema: property }),
    ),
  );
};
