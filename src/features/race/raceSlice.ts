import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { CarEngineStatus, WinnerAnnouncement } from '@/shared/types';
import type { RootState } from '@/app/store';

interface RaceState {
  statuses: Record<number, CarEngineStatus>;
  winner: WinnerAnnouncement | null;
  racing: boolean;
}

const initialState: RaceState = {
  statuses: {},
  winner: null,
  racing: false,
};

const raceSlice = createSlice({
  name: 'race',
  initialState,
  reducers: {
    setCarStatus(state, action: PayloadAction<{ id: number; status: CarEngineStatus }>) {
      state.statuses[action.payload.id] = action.payload.status;
    },
    clearCarStatus(state, action: PayloadAction<number>) {
      delete state.statuses[action.payload];
    },
    setWinner(state, action: PayloadAction<WinnerAnnouncement | null>) {
      state.winner = action.payload;
    },
    setRacing(state, action: PayloadAction<boolean>) {
      state.racing = action.payload;
    },
    resetAll() {
      return initialState;
    },
  },
});

export const { setCarStatus, clearCarStatus, setWinner, setRacing, resetAll } = raceSlice.actions;
export default raceSlice.reducer;

// Returns a selector for one car's status. A car with no entry yet counts as
// 'idle', so a fresh car shows the right (enabled Start / disabled Stop) state.
export const selectCarStatus =
  (id: number) =>
  (state: RootState): CarEngineStatus =>
    state.race.statuses[id] ?? 'idle';
export const selectWinner = (state: RootState): WinnerAnnouncement | null => state.race.winner;
export const selectRacing = (state: RootState): boolean => state.race.racing;
