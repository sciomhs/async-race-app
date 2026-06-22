import { MAX_NAME_LENGTH, MIN_NAME_LENGTH } from '@/shared/constants';

/* A car name is valid when, trimmed, it is non-empty and not too long. */
export function isValidCarName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= MIN_NAME_LENGTH && trimmed.length <= MAX_NAME_LENGTH;
}
