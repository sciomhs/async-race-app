import type { Car } from '@/shared/types';
import { CarTrack } from './CarTrack';
import styles from './GarageView.module.css';

interface CarListProps {
  cars: Car[];
}

export function CarList({ cars }: CarListProps) {
  if (cars.length === 0) {
    return <p className={styles.empty}>No cars in the garage yet — create one or generate 100.</p>;
  }
  return (
    <div className={styles.list}>
      {cars.map((car) => (
        <CarTrack key={car.id} car={car} />
      ))}
    </div>
  );
}
