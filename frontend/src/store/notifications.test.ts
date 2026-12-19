import { describe, expect, it } from 'vitest';
import { addNotice, removeNotice } from './notifications';

describe('notifications', () => {
  it('addNotice i removeNotice zwracają nowe tablice', () => {
    const empty = Object.freeze([]) as readonly never[];
    const one = addNotice(empty, { id: 1, message: 'Zapisano', tone: 'success' });
    expect(one).toHaveLength(1);
    expect(empty).toHaveLength(0);
    expect(removeNotice(one, 1)).toEqual([]);
    expect(one).toHaveLength(1);
  });
});
