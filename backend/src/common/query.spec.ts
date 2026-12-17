import { allOf, buildSearchWhere, listQuerySchema, toOrderBy, toPage, toPrismaPage } from './query';

describe('query', () => {
  const schema = listQuerySchema(['name', 'id']);

  it('listQuerySchema uzupełnia wartości domyślne i konwertuje typy', () => {
    expect(schema.parse({ page: '2', pageSize: '25' })).toEqual({
      page: 2,
      pageSize: 25,
      sortBy: 'name',
      sortOrder: 'asc',
    });
  });

  it('listQuerySchema odrzuca nieznane pole sortowania', () => {
    expect(() => schema.parse({ sortBy: 'password' })).toThrow();
  });

  it('buildSearchWhere jest funkcją curried budującą warunek OR', () => {
    const search = buildSearchWhere<object>(['name', 'employee.lastName']);
    expect(search(undefined)).toEqual({});
    expect(search('nowak')).toEqual({
      OR: [
        { name: { contains: 'nowak', mode: 'insensitive' } },
        { employee: { lastName: { contains: 'nowak', mode: 'insensitive' } } },
      ],
    });
  });

  it('allOf pomija puste warunki', () => {
    expect(allOf({ deletedAt: null }, {}, undefined)).toEqual({ AND: [{ deletedAt: null }] });
  });

  it('toPrismaPage i toOrderBy tłumaczą parametry listy na argumenty Prismy', () => {
    expect(toPrismaPage({ page: 3, pageSize: 10 })).toEqual({ skip: 30, take: 10 });
    expect(toOrderBy({ sortBy: 'department.name', sortOrder: 'desc' })).toEqual({
      department: { name: 'desc' },
    });
  });

  it('toPage składa odpowiedź z wyników i liczby rekordów', () => {
    expect(toPage({ page: 0, pageSize: 2 })([['a', 'b'], 7])).toEqual({
      data: ['a', 'b'],
      total: 7,
      page: 0,
      pageSize: 2,
    });
  });
});
