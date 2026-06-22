import { CreateCarForm } from './CreateCarForm';
import { EditCarForm } from './EditCarForm';
import styles from './CarForm.module.css';

export function CarForm() {
  return (
    <div className={styles.panel}>
      <CreateCarForm />
      <EditCarForm />
    </div>
  );
}
