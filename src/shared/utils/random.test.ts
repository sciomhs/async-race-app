import { describe, expect, it } from 'vitest';
import { createRandomCars, randomCarName, randomColor } from './random';

describe('randomColor', () => {
  it('produces a 7-character hex string', () => {
    const color = randomColor();
    expect(color).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('randomCarName', () => {
  it('combines a brand and a model separated by a space', () => {
    const name = randomCarName();
    expect(name.split(' ').length).toBeGreaterThanOrEqual(2);
  });
});

describe('createRandomCars', () => {
  it('creates the requested number of valid drafts', () => {
    const cars = createRandomCars(100);
    expect(cars).toHaveLength(100);
    cars.forEach((car) => {
      expect(car.name.length).toBeGreaterThan(0);
      expect(car.color).toMatch(/^#[0-9a-f]{6}$/);
    });
  });
});
