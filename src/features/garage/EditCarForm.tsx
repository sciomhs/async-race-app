import { Button } from '@/shared/ui/Button/Button';
import { CarFields } from './CarFields';
import { useCarEditor } from './useCarForms';
import styles from './CarForm.module.css';

export function EditCarForm() {
  const { form, active, valid, isLoading, submit, onName, onColor, onCancel } = useCarEditor();

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        submit(event).catch(() => undefined);
      }}
    >
      <CarFields
        nameLabel="Edit car name"
        colorLabel="Edit car colour"
        placeholder="Select a car to edit"
        name={form.name}
        color={form.color}
        disabled={!active}
        onName={onName}
        onColor={onColor}
      />
      <Button type="submit" disabled={!active || !valid || isLoading}>
        Update
      </Button>
      <Button type="button" variant="ghost" disabled={!active} onClick={onCancel}>
        Cancel
      </Button>
    </form>
  );
}
