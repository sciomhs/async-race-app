import { garageApi } from '@/services/api/garageApi';
import { winnersApi } from '@/services/api/winnersApi';
import { createRandomCars } from '@/shared/utils/random';
import type { AppDispatch } from '@/app/store';

/* Deletes a car and its winners-table record (the spec requires both). */
export async function deleteCarCascade(dispatch: AppDispatch, id: number): Promise<void> {
  await dispatch(garageApi.endpoints.deleteCar.initiate(id)).unwrap();
  try {
    await dispatch(winnersApi.endpoints.deleteWinner.initiate(id)).unwrap();
  } catch {
    // The car never won, so there is no winner record to remove.
  }
}

/* Creates a batch of random cars in parallel, then lets the cache refetch. */
export async function generateRandomCars(dispatch: AppDispatch, count: number): Promise<void> {
  const drafts = createRandomCars(count);
  await Promise.all(
    drafts.map((draft) => dispatch(garageApi.endpoints.createCar.initiate(draft)).unwrap()),
  );
}
