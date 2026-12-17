/**
 * Małe, czyste funkcje pomocnicze w stylu funkcyjnym.
 * Żadna z nich nie modyfikuje argumentów — zawsze zwracają nowe wartości.
 */

export type Fn<A, B> = (a: A) => B;

/** Przepuszcza wartość przez kolejne funkcje: pipe(x, f, g) === g(f(x)). */
export function pipe<A>(a: A): A;
export function pipe<A, B>(a: A, ab: Fn<A, B>): B;
export function pipe<A, B, C>(a: A, ab: Fn<A, B>, bc: Fn<B, C>): C;
export function pipe<A, B, C, D>(a: A, ab: Fn<A, B>, bc: Fn<B, C>, cd: Fn<C, D>): D;
export function pipe<A, B, C, D, E>(a: A, ab: Fn<A, B>, bc: Fn<B, C>, cd: Fn<C, D>, de: Fn<D, E>): E;
export function pipe(a: unknown, ...fns: Fn<unknown, unknown>[]): unknown {
  return fns.reduce((acc, fn) => fn(acc), a);
}

/** Suma wartości wyznaczonych przez funkcję `f` (curried). */
export const sumBy =
  <T>(f: Fn<T, number>) =>
  (xs: readonly T[]): number =>
    xs.reduce((sum, x) => sum + f(x), 0);

/**
 * Grupuje elementy po kluczu i redukuje każdą grupę (curried).
 * Zwraca nowy obiekt — akumulator nie jest mutowany.
 */
export const groupReduce =
  <T, V>(key: Fn<T, string>, reducer: (acc: V, x: T) => V, initial: V) =>
  (xs: readonly T[]): Record<string, V> =>
    xs.reduce<Record<string, V>>((groups, x) => {
      const k = key(x);
      return { ...groups, [k]: reducer(groups[k] ?? initial, x) };
    }, {});

/** Zamienia obiekt {klucz: wartość} na posortowaną malejąco listę par. */
export const toSortedEntries =
  <K extends string, V extends string>(keyName: K, valueName: V) =>
  (record: Record<string, number>): Array<Record<K, string> & Record<V, number>> =>
    Object.entries(record)
      .map(([k, v]) => ({ [keyName]: k, [valueName]: v }) as Record<K, string> & Record<V, number>)
      .sort((a, b) => b[valueName] - a[valueName]);

/** Buduje zagnieżdżony obiekt ze ścieżki: nest(['a','b'], 1) => { a: { b: 1 } }. */
export const nest = (path: readonly string[], leaf: unknown): Record<string, unknown> =>
  path.reduceRight<unknown>((acc, key) => ({ [key]: acc }), leaf) as Record<string, unknown>;

/** Zaokrągla kwotę do groszy. */
export const roundMoney = (value: number): number => Math.round(value * 100) / 100;
