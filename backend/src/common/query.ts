import { z } from 'zod';
import { nest } from './fp';

/**
 * Schemat parametrów listy (paginacja, sortowanie, wyszukiwanie) dla wybranych pól.
 * Funkcja wyższego rzędu: dla listy pól sortowalnych zwraca gotowy schemat Zod.
 */
export const listQuerySchema = <const S extends readonly [string, ...string[]]>(sortable: S) =>
  z.object({
    page: z.coerce.number().int().min(0).default(0),
    pageSize: z.coerce.number().int().min(1).max(100).default(10),
    sortBy: z.enum(sortable).default(sortable[0]),
    sortOrder: z.enum(['asc', 'desc']).default('asc'),
    search: z.string().trim().optional(),
  });

export type ListQuery = {
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  search?: string;
};

export type Page<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
};

/**
 * Currying: najpierw podajemy pola, w których szukamy, a dostajemy funkcję,
 * która dla frazy zwraca warunek `where` Prismy. Pola zagnieżdżone zapisujemy
 * ścieżką, np. 'employee.lastName'.
 */
export const buildSearchWhere =
  <W>(fields: readonly string[]) =>
  (search?: string): W =>
    (search
      ? { OR: fields.map((field) => nest(field.split('.'), { contains: search, mode: 'insensitive' })) }
      : {}) as W;

/** Łączy warunki w jeden `AND`, pomijając puste obiekty. */
export const allOf = <W>(...conditions: ReadonlyArray<object | undefined>): W =>
  ({ AND: conditions.filter((c): c is object => !!c && Object.keys(c).length > 0) }) as W;

/** Numer strony i jej rozmiar => skip/take dla Prismy. */
export const toPrismaPage = ({ page, pageSize }: Pick<ListQuery, 'page' | 'pageSize'>) => ({
  skip: page * pageSize,
  take: pageSize,
});

/** 'employee.lastName' + 'desc' => { employee: { lastName: 'desc' } }. */
export const toOrderBy = <O>({ sortBy, sortOrder }: Pick<ListQuery, 'sortBy' | 'sortOrder'>): O =>
  nest(sortBy.split('.'), sortOrder) as O;

/** Para [elementy, liczba wszystkich] => obiekt strony (curried, styl point-free). */
export const toPage =
  ({ page, pageSize }: Pick<ListQuery, 'page' | 'pageSize'>) =>
  <T>([data, total]: [T[], number]): Page<T> => ({ data, total, page, pageSize });
