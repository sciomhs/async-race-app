/* The single source of truth for tunable values, so the rest of the codebase
 * stays free of magic numbers and strings (see the spec's code-quality rules). */

export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:3000';

export const ENDPOINTS = {
  garage: '/garage',
  winners: '/winners',
  engine: '/engine',
} as const;

export const CARS_PER_PAGE = 7;
export const WINNERS_PER_PAGE = 10;
export const RANDOM_CARS_BATCH = 100;

export const MIN_NAME_LENGTH = 1;
export const MAX_NAME_LENGTH = 40;

export const MS_IN_SECOND = 1000;
export const TIME_DECIMALS = 2;
/* 10 ** TIME_DECIMALS, precomputed to keep the rounding helper literal-free. */
export const TIME_ROUND_FACTOR = 100;

/* Random hex-colour generation. */
export const HEX_COLOR_MAX = 0xffffff;
export const HEX_RADIX = 16;
export const HEX_DIGITS = 6;

export const TOTAL_COUNT_HEADER = 'x-total-count';

export const DEFAULT_CAR_COLOR = '#3b82f6';

/* HTTP status used by the engine "drive" endpoint to signal a broken engine. */
export const ENGINE_BROKEN_STATUS = 500;

export const ROUTES = {
  garage: '/garage',
  winners: '/winners',
} as const;

/* Random-name pools: at least ten options per part, as the spec requires. */
export const CAR_BRANDS: readonly string[] = [
  'Tesla',
  'Ford',
  'Chevrolet',
  'BMW',
  'Audi',
  'Toyota',
  'Nissan',
  'Porsche',
  'Lamborghini',
  'Ferrari',
  'McLaren',
  'Mazda',
];

export const CAR_MODELS: readonly string[] = [
  'Model S',
  'Mustang',
  'Camaro',
  'M3',
  'RS6',
  'Supra',
  'GT-R',
  '911',
  'Huracan',
  'Roma',
  'Senna',
  'MX-5',
];
