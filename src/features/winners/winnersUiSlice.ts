import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { SortOrder, WinnersSortField } from '@/shared/types';
import type { RootState } from '@/app/store';

interface WinnersUiState {
  page: number;
  sort: WinnersSortField;
  order: SortOrder;
}

const initialState: WinnersUiState = {
  page: 1,
  sort: 'id',
  order: 'ASC',
};

const winnersUiSlice = createSlice({
  name: 'winnersUi',
  initialState,
  reducers: {
    setWinnersPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    toggleSort(state, action: PayloadAction<WinnersSortField>) {
      if (state.sort === action.payload) {
        state.order = state.order === 'ASC' ? 'DESC' : 'ASC';
      } else {
        state.sort = action.payload;
        state.order = 'ASC';
      }
    },
  },
});

export const { setWinnersPage, toggleSort } = winnersUiSlice.actions;
export default winnersUiSlice.reducer;

export const selectWinnersPage = (state: RootState): number => state.winnersUi.page;
export const selectWinnersSort = (state: RootState): WinnersSortField => state.winnersUi.sort;
export const selectWinnersOrder = (state: RootState): SortOrder => state.winnersUi.order;
