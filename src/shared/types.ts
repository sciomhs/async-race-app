/* Domain types shared across the API layer, store, and UI. */

export interface Car {
  id: number;
  name: string;
  color: string;
}

/* Payload for create/update car requests (server assigns the id). */
export interface CarDraft {
  name: string;
  color: string;
}

export interface Winner {
  id: number;
  wins: number;
  time: number;
}

/* A winners-table row joined with its car details for rendering. */
export interface WinnerRow extends Winner {
  name: string;
  color: string;
}

export interface EngineResponse {
  velocity: number;
  distance: number;
}

export type EngineToggleStatus = 'started' | 'stopped';

export type WinnersSortField = 'id' | 'wins' | 'time';
export type SortOrder = 'ASC' | 'DESC';

export interface WinnersQuery {
  page: number;
  sort: WinnersSortField;
  order: SortOrder;
}

/* A page of results plus the total count read from the X-Total-Count header. */
export interface Page<T> {
  items: T[];
  total: number;
}

/* Lifecycle of a single car's engine, used to drive button-disabled states. */
export type CarEngineStatus =
  | 'idle' // at the start line, engine off
  | 'starting' // awaiting the velocity response
  | 'driving' // animating along the track
  | 'finished' // reached the finish line
  | 'broken' // engine failed mid-track (500)
  | 'stopping'; // awaiting the stop response

export interface RaceResult {
  id: number;
  time: number; // seconds, rounded to TIME_DECIMALS
}

export interface WinnerAnnouncement {
  name: string;
  time: number;
}
