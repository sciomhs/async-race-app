import { configureStore } from '@reduxjs/toolkit';
import { garageApi } from '@/services/api/garageApi';
import { winnersApi } from '@/services/api/winnersApi';
import raceReducer from '@/features/race/raceSlice';
import garageUiReducer from '@/features/garage/garageUiSlice';
import winnersUiReducer from '@/features/winners/winnersUiSlice';

export const store = configureStore({
  reducer: {
    [garageApi.reducerPath]: garageApi.reducer,
    [winnersApi.reducerPath]: winnersApi.reducer,
    race: raceReducer,
    garageUi: garageUiReducer,
    winnersUi: winnersUiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(garageApi.middleware, winnersApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
