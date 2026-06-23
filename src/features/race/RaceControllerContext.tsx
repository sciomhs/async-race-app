import { createContext, useContext, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useAppDispatch } from '@/app/hooks';
import { RaceController } from '@/services/engine/RaceController';
import { resetAll, setCarStatus } from './raceSlice';

/*
 * Why this file exists: the RaceController is a plain class, but every car row
 * and the Race/Reset buttons all need to talk to the SAME instance. React
 * Context shares that one instance down the tree without prop-drilling.
 *
 *   RaceControllerProvider  -> creates one controller, cleans it up on unmount
 *   useRaceController()      -> any component grabs that controller
 *
 * The controller reports each car's status by dispatching to raceSlice, which
 * is what drives the disabled state of the Start/Stop buttons.
 */
const RaceControllerContext = createContext<RaceController | null>(null);

interface ProviderProps {
  children: ReactNode;
}

/* Creates one controller for the cars on screen and tears it down on unmount,
 * so leaving the Garage view cancels any running race cleanly. */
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
