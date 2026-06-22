import { Button } from '@/shared/ui/Button/Button';
import { CarFields } from './CarFields';
import { useCarCreator } from './useCarForms';
import styles from './CarForm.module.css';

export function CreateCarForm() {
  const { form, valid, isLoading, submit, onName, onColor } = useCarCreator();

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        submit(event).catch(() => undefined);
      }}
    >
      <CarFields
        nameLabel="New car name"
        colorLabel="New car colour"
        placeholder="Car name"
        name={form.name}
        color={form.color}
        onName={onName}
        onColor={onColor}
      />
      <Button type="submit" disabled={!valid || isLoading}>
        Create
      </Button>
    </form>
  );
}
