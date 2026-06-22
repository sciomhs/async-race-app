import type { ChangeEvent } from 'react';
import { TextInput } from '@/shared/ui/TextInput/TextInput';
import { ColorPicker } from '@/shared/ui/ColorPicker/ColorPicker';
import { MAX_NAME_LENGTH } from '@/shared/constants';

interface CarFieldsProps {
  nameLabel: string;
  colorLabel: string;
  placeholder: string;
  name: string;
  color: string;
  disabled?: boolean;
  onName: (value: string) => void;
  onColor: (value: string) => void;
}

/* The name + colour pair shared by the create and edit forms. */
export function CarFields({
  nameLabel,
  colorLabel,
  placeholder,
  name,
  color,
  disabled = false,
  onName,
  onColor,
}: CarFieldsProps) {
  return (
    <>
      <TextInput
        label={nameLabel}
        placeholder={placeholder}
        value={name}
        disabled={disabled}
        maxLength={MAX_NAME_LENGTH}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onName(event.target.value)}
      />
      <ColorPicker label={colorLabel} value={color} disabled={disabled} onChange={onColor} />
    </>
  );
}
