import { groupReduce, nest, pipe, roundMoney, sumBy, toSortedEntries } from './fp';

describe('fp', () => {
  it('pipe przepuszcza wartość przez kolejne funkcje', () => {
    expect(
      pipe(
        2,
        (x) => x + 1,
        (x) => x * 10,
        String,
      ),
    ).toBe('30');
  });

  it('sumBy sumuje wartości wyznaczone przez funkcję', () => {
    expect(sumBy<{ price: number }>((d) => d.price)([{ price: 10 }, { price: 5.5 }])).toBe(15.5);
    expect(sumBy<number>((x) => x)([])).toBe(0);
  });

  it('groupReduce grupuje bez mutowania danych wejściowych', () => {
    const input = Object.freeze(['a', 'b', 'a'] as const);
    const count = groupReduce<string, number>(
      (x) => x,
      (n) => n + 1,
      0,
    );
    expect(count(input)).toEqual({ a: 2, b: 1 });
    expect(input).toEqual(['a', 'b', 'a']);
  });

  it('toSortedEntries zwraca listę posortowaną malejąco', () => {
    expect(toSortedEntries('name', 'count')({ x: 1, y: 3 })).toEqual([
      { name: 'y', count: 3 },
      { name: 'x', count: 1 },
    ]);
  });

  it('nest buduje zagnieżdżony obiekt ze ścieżki', () => {
    expect(nest(['employee', 'lastName'], 'asc')).toEqual({ employee: { lastName: 'asc' } });
  });

  it('roundMoney zaokrągla do groszy', () => {
    expect(roundMoney(0.1 + 0.2)).toBe(0.3);
  });
});
