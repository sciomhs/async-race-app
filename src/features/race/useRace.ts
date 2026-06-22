import { useCallback, useMemo } from 'react';
import { useAppDispatch } from '@/app/hooks';
import { recordWinner } from '@/features/winners/recordWinner';
import type { Car } from '@/shared/types';
import { setRacing, setWinner } from './raceSlice';
import { useRaceController } from './RaceControllerContext';

interface RaceActions {
  startRace: () => Promise<void>;
  resetRace: () => Promise<void>;
}

/* Page-level race orchestration: start all cars, announce and persist the
 * winner, and reset every car back to the start line. */
export function useRace(cars: Car[]): RaceActions {
  const controller = useRaceController();
  const dispatch = useAppDispatch();
  const ids = useMemo(() => cars.map((car) => car.id), [cars]);
  const carsById = useMemo(() => new Map(cars.map((car) => [car.id, car])), [cars]);

  const startRace = useCallback(async (): Promise<void> => {
    if (ids.length === 0) {
      return;
    }
    dispatch(setWinner(null));
    dispatch(setRacing(true));
    const result = await controller.startRace(ids);
    const car = result ? carsById.get(result.id) : undefined;
    if (result && car) {
      dispatch(setWinner({ name: car.name, time: result.time }));
      await recordWinner(dispatch, result);
    }
  }, [controller, dispatch, ids, carsById]);

  const resetRace = useCallback(async (): Promise<void> => {
    await controller.resetRace(ids);
    dispatch(setRacing(false));
    dispatch(setWinner(null));
  }, [controller, dispatch, ids]);

  return { startRace, resetRace };
}
