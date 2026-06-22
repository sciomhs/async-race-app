import { createContext, useContext, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useAppDispatch } from '@/app/hooks';
import { RaceController } from '@/services/engine/RaceController';
import { resetAll, setCarStatus } from './raceSlice';

const RaceControllerContext = createContext<RaceController | null>(null);

interface ProviderProps {
  children: ReactNode;
}

/* Owns a single RaceController for the cars currently on screen and tears it
 * down on unmount so leaving the view cancels any running race cleanly. */
export function RaceControllerProvider({ children }: ProviderProps) {
  const dispatch = useAppDispatch();
  const ref = useRef<RaceController | null>(null);
  if (ref.current === null) {
    ref.current = new RaceController((id, status) => dispatch(setCarStatus({ id, status })));
  }
  const controller = ref.current;

  useEffect(
    () => () => {
      controller.disposeAll();
      dispatch(resetAll());
    },
    [controller, dispatch],
  );

  return (
    <RaceControllerContext.Provider value={controller}>{children}</RaceControllerContext.Provider>
  );
}

export function useRaceController(): RaceController {
  const controller = useContext(RaceControllerContext);
  if (!controller) {
    throw new Error('useRaceController must be used within a RaceControllerProvider');
  }
  return controller;
}
