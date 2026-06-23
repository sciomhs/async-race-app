import { winnersApi } from '@/services/api/winnersApi';
import type { AppDispatch } from '@/app/store';
import type { RaceResult } from '@/shared/types';

/**
 * Persists a race winner. The first victory creates a record; later victories
 * increment the win count and keep only the better (smaller) time.
 */
export async function recordWinner(dispatch: AppDispatch, result: RaceResult): Promise<void> {
  // Ask the server whether this car already has a winners record.
  // forceRefetch skips the cache so we always read the current wins/time.
  const query = dispatch(
    winnersApi.endpoints.getWinnerById.initiate(result.id, { forceRefetch: true }),
  );
  try {
    const existing = await query.unwrap();
    if (!existing) {
      // First ever win: create the record with 1 win and this time.
      await dispatch(
        winnersApi.endpoints.createWinner.initiate({ id: result.id, wins: 1, time: result.time }),
      ).unwrap();
      return;
    }
    // Already won before: +1 win, but only keep the time if it is faster.
    await dispatch(
      winnersApi.endpoints.updateWinner.initiate({
        id: result.id,
        wins: existing.wins + 1,
        time: Math.min(existing.time, result.time),
      }),
    ).unwrap();
  } finally {
    // initiate() opens a cache subscription; release it so it can be cleaned up.
    query.unsubscribe();
  }
}
