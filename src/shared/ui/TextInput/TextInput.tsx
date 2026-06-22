import type { InputHTMLAttributes } from 'react';
import styles from './TextInput.module.css';

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function TextInput({ label, className, ...rest }: TextInputProps) {
  return (
    <input
      type="text"
      aria-label={label}
      className={[styles.input, className].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}
