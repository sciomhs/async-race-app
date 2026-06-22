import { memo, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { CarIcon } from '@/shared/ui/CarIcon/CarIcon';
import { selectCarStatus } from '@/features/race/raceSlice';
import { useRaceController } from '@/features/race/RaceControllerContext';
import { useRegisterCar } from '@/features/race/useRegisterCar';
import type { Car } from '@/shared/types';
import { CarControls } from './CarControls';
import { startEdit } from './garageUiSlice';
import { deleteCarCascade } from './carActions';
import styles from './CarTrack.module.css';

interface CarTrackProps {
  car: Car;
}

function CarTrackComponent({ car }: CarTrackProps) {
  const controller = useRaceController();
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectCarStatus(car.id));
  const carRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  useRegisterCar(car.id, carRef, trackRef);

  return (
    <div className={styles.row}>
      <CarControls
        car={car}
        status={status}
        onSelect={() => dispatch(startEdit(car))}
        onRemove={() => {
          deleteCarCascade(dispatch, car.id).catch(() => undefined);
        }}
        onStart={() => {
          controller.startCar(car.id).catch(() => undefined);
        }}
        onStop={() => {
          controller.stopCar(car.id).catch(() => undefined);
        }}
      />
      <div className={styles.track} ref={trackRef}>
        <div className={styles.car} ref={carRef}>
          <CarIcon color={car.color} className={styles.icon} title={car.name} />
        </div>
        <span className={styles.flag} aria-hidden>
          🏁
        </span>
      </div>
    </div>
  );
}

export const CarTrack = memo(CarTrackComponent);
