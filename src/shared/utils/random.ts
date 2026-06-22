import { CAR_BRANDS, CAR_MODELS, HEX_COLOR_MAX, HEX_DIGITS, HEX_RADIX } from '@/shared/constants';
import type { CarDraft } from '@/shared/types';

/* Picks a random element from a non-empty pool. */
function pick<T>(items: readonly T[]): T {
  const index = Math.floor(Math.random() * items.length);
  return items[index] as T;
}

export function randomColor(): string {
  const value = Math.floor(Math.random() * (HEX_COLOR_MAX + 1));
  return `#${value.toString(HEX_RADIX).padStart(HEX_DIGITS, '0')}`;
}

export function randomCarName(): string {
  return `${pick(CAR_BRANDS)} ${pick(CAR_MODELS)}`;
}

export function randomCarDraft(): CarDraft {
  return { name: randomCarName(), color: randomColor() };
}

export function createRandomCars(count: number): CarDraft[] {
  return Array.from({ length: count }, () => randomCarDraft());
}
