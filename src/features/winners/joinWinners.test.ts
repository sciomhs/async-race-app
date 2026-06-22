import { describe, expect, it } from 'vitest';
import type { Car, Winner } from '@/shared/types';
import { joinWinners } from './joinWinners';

const cars: Car[] = [
  { id: 1, name: 'Tesla', color: '#ff0000' },
  { id: 2, name: 'Ford', color: '#00ff00' },
];

describe('joinWinners', () => {
  it('joins winner records with their car details', () => {
    const winners: Winner[] = [{ id: 1, wins: 3, time: 2.5 }];
    expect(joinWinners(winners, cars)).toEqual([
      { id: 1, wins: 3, time: 2.5, name: 'Tesla', color: '#ff0000' },
    ]);
  });

  it('drops winners whose car no longer exists', () => {
    const winners: Winner[] = [{ id: 99, wins: 1, time: 1 }];
    expect(joinWinners(winners, cars)).toEqual([]);
  });
});
