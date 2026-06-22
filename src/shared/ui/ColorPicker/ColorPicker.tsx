import type { ChangeEvent } from 'react';
import styles from './ColorPicker.module.css';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  label: string;
  disabled?: boolean;
}

export function ColorPicker({ value, onChange, label, disabled = false }: ColorPickerProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onChange(event.target.value);
  };

  return (
    <input
      type="color"
      className={styles.picker}
      value={value}
      disabled={disabled}
      aria-label={label}
      onChange={handleChange}
    />
  );
}
