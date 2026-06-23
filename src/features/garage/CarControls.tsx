import { Button } from '@/shared/ui/Button/Button';
import type { Car, CarEngineStatus } from '@/shared/types';
import styles from './CarTrack.module.css';

interface CarControlsProps {
  car: Car;
  status: CarEngineStatus;
  onSelect: () => void;
  onRemove: () => void;
  onStart: () => void;
  onStop: () => void;
}

export function CarControls({
  car,
  status,
  onSelect,
  onRemove,
  onStart,
  onStop,
}: CarControlsProps) {
  // "engaged" = the car is doing anything other than sitting at the start line.
  // Start (A) is disabled while engaged; Stop (B) is disabled when it is idle.
  const engaged = status !== 'idle';
  return (
    <div className={styles.controls}>
      <Button variant="ghost" onClick={onSelect}>
        Select
      </Button>
      <Button variant="danger" onClick={onRemove}>
        Remove
      </Button>
      <Button
        variant="primary"
        disabled={engaged}
        onClick={onStart}
        aria-label={`Start ${car.name}`}
      >
        A
      </Button>
      <Button
        variant="secondary"
        disabled={!engaged}
        onClick={onStop}
        aria-label={`Stop ${car.name}`}
      >
        B
      </Button>
      <span className={styles.name} style={{ color: car.color }}>
        {car.name}
      </span>
    </div>
  );
}
