import { useEffect } from 'react';
import type { RefObject } from 'react';
import { useAppDispatch } from '@/app/hooks';
import { clearCarStatus } from './raceSlice';
import { useRaceController } from './RaceControllerContext';

/* Registers a car's DOM nodes with the controller and cleans up on unmount,
 * so leaving the page cancels animations/requests and clears stale status. */
export function useRegisterCar(
  id: number,
  carRef: RefObject<HTMLElement>,
  trackRef: RefObject<HTMLElement>,
): void {
  const controller = useRaceController();
  const dispatch = useAppDispatch();

  useEffect(() => {
    const carEl = carRef.current;
    const trackEl = trackRef.current;
    if (carEl && trackEl) {
      controller.register(id, carEl, trackEl);
    }
    return () => {
      controller.unregister(id);
      dispatch(clearCarStatus(id));
    };
  }, [controller, dispatch, id, carRef, trackRef]);
}
