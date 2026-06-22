import { MS_IN_SECOND, TIME_DECIMALS, TIME_ROUND_FACTOR } from '@/shared/constants';

/* Converts a duration in milliseconds to seconds, rounded for display. */
export function msToSeconds(ms: number): number {
  return Math.round((ms / MS_IN_SECOND) * TIME_ROUND_FACTOR) / TIME_ROUND_FACTOR;
}

/* Formats a seconds value with a fixed number of decimals for the table. */
export function formatSeconds(seconds: number): string {
  return seconds.toFixed(TIME_DECIMALS);
}

/* Total number of pages for a given item count and page size (>= 1). */
export function pageCount(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage));
}
