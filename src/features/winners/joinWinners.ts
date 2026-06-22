import type { Car, Winner, WinnerRow } from '@/shared/types';

/* Joins winner records with their car details, dropping any whose car no
 * longer exists (e.g. it was deleted from the garage). */
export function joinWinners(winners: Winner[], cars: Car[]): WinnerRow[] {
  const carsById = new Map(cars.map((car) => [car.id, car]));
  return winners.flatMap((winner) => {
    const car = carsById.get(winner.id);
    if (!car) {
      return [];
    }
    return [{ ...winner, name: car.name, color: car.color }];
  });
}
