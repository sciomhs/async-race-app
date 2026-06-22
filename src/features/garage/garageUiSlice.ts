import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { DEFAULT_CAR_COLOR } from '@/shared/constants';
import type { Car, CarDraft } from '@/shared/types';
import type { RootState } from '@/app/store';

interface GarageUiState {
  page: number;
  createForm: CarDraft;
  editingId: number | null;
  editForm: CarDraft;
}

const emptyDraft = (): CarDraft => ({ name: '', color: DEFAULT_CAR_COLOR });

const initialState: GarageUiState = {
  page: 1,
  createForm: emptyDraft(),
  editingId: null,
  editForm: emptyDraft(),
};

const garageUiSlice = createSlice({
  name: 'garageUi',
  initialState,
  reducers: {
    setGaragePage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    setCreateName(state, action: PayloadAction<string>) {
      state.createForm.name = action.payload;
    },
    setCreateColor(state, action: PayloadAction<string>) {
      state.createForm.color = action.payload;
    },
    resetCreateForm(state) {
      state.createForm = emptyDraft();
    },
    startEdit(state, action: PayloadAction<Car>) {
      state.editingId = action.payload.id;
      state.editForm = { name: action.payload.name, color: action.payload.color };
    },
    setEditName(state, action: PayloadAction<string>) {
      state.editForm.name = action.payload;
    },
    setEditColor(state, action: PayloadAction<string>) {
      state.editForm.color = action.payload;
    },
    cancelEdit(state) {
      state.editingId = null;
      state.editForm = emptyDraft();
    },
  },
});

export const {
  setGaragePage,
  setCreateName,
  setCreateColor,
  resetCreateForm,
  startEdit,
  setEditName,
  setEditColor,
  cancelEdit,
} = garageUiSlice.actions;
export default garageUiSlice.reducer;

export const selectGaragePage = (state: RootState): number => state.garageUi.page;
export const selectCreateForm = (state: RootState): CarDraft => state.garageUi.createForm;
export const selectEditingId = (state: RootState): number | null => state.garageUi.editingId;
export const selectEditForm = (state: RootState): CarDraft => state.garageUi.editForm;
