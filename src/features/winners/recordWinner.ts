import { winnersApi } from '@/services/api/winnersApi';
import type { AppDispatch } from '@/app/store';
import type { RaceResult } from '@/shared/types';

/**
 * Persists a race winner. The first victory creates a record; later victories
 * increment the win count and keep only the better (smaller) time.
 */
export async function recordWinner(dispatch: AppDispatch, result: RaceResult): Promise<void> {
  const query = dispatch(
    winnersApi.endpoints.getWinnerById.initiate(result.id, { forceRefetch: true }),
  );
  try {
    const existing = await query.unwrap();
    if (!existing) {
      await dispatch(
        winnersApi.endpoints.createWinner.initiate({ id: result.id, wins: 1, time: result.time }),
      ).unwrap();
      return;
    }
    await dispatch(
      winnersApi.endpoints.updateWinner.initiate({
        id: result.id,
        wins: existing.wins + 1,
        time: Math.min(existing.time, result.time),
      }),
    ).unwrap();
  } finally {
    query.unsubscribe();
  }
}
