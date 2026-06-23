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

/*
 * The logic behind the page's Race and Reset buttons. The controller does the
 * racing; this hook handles the React side: flip the "racing" flag, show the
 * winner banner, and save the winner to the server.
 */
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
    const result = await controller.startRace(ids); // resolves with the first finisher
    const car = result ? carsById.get(result.id) : undefined;
    if (result && car) {
      dispatch(setWinner({ name: car.name, time: result.time })); // show the banner
      await recordWinner(dispatch, result); // create or update the winners record
    }
  }, [controller, dispatch, ids, carsById]);

  const resetRace = useCallback(async (): Promise<void> => {
    await controller.resetRace(ids);
    dispatch(setRacing(false));
    dispatch(setWinner(null));
  }, [controller, dispatch, ids]);

  return { startRace, resetRace };
}
