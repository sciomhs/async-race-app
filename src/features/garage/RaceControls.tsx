import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/shared/ui/Button/Button';
import { RANDOM_CARS_BATCH } from '@/shared/constants';
import { selectRacing } from '@/features/race/raceSlice';
import { useRace } from '@/features/race/useRace';
import type { Car } from '@/shared/types';
import { generateRandomCars } from './carActions';
import styles from './RaceControls.module.css';

interface RaceControlsProps {
  cars: Car[];
}

export function RaceControls({ cars }: RaceControlsProps) {
  const dispatch = useAppDispatch();
  const racing = useAppSelector(selectRacing);
  const { startRace, resetRace } = useRace(cars);
  const noCars = cars.length === 0;

  return (
    <div className={styles.controls}>
      <Button
        disabled={racing || noCars}
        onClick={() => {
          startRace().catch(() => undefined);
        }}
      >
        Race
      </Button>
      <Button
        variant="secondary"
        disabled={!racing}
        onClick={() => {
          resetRace().catch(() => undefined);
        }}
      >
        Reset
      </Button>
      <Button
        variant="ghost"
        disabled={racing}
        onClick={() => {
          generateRandomCars(dispatch, RANDOM_CARS_BATCH).catch(() => undefined);
        }}
      >
        Generate 100 cars
      </Button>
    </div>
  );
}
