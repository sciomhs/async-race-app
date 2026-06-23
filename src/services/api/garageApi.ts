import { createApi } from '@reduxjs/toolkit/query/react';
import { CARS_PER_PAGE, ENDPOINTS } from '@/shared/constants';
import type { Car, CarDraft, Page } from '@/shared/types';
import { baseQuery, readTotalCount } from './http';

const LIST_ID = 'LIST';
const ALL_ID = 'ALL';

/* RTK Query slice for car CRUD. Pagination total comes from X-Total-Count. */
export const garageApi = createApi({
  reducerPath: 'garageApi',
  baseQuery,
  tagTypes: ['Cars', 'Car'],
  endpoints: (builder) => ({
    getCars: builder.query<Page<Car>, number>({
      // One page of 7 cars. The body is just the array, so we read the TOTAL
      // number of cars from the X-Total-Count response header (for pagination).
      query: (page) => ({
        url: ENDPOINTS.garage,
        params: { _page: page, _limit: CARS_PER_PAGE },
      }),
      transformResponse: (items: Car[], meta) => ({
        items,
        total: readTotalCount(meta, items.length),
      }),
      // Cache tags: this query is tagged with the list + each car id. Any
      // mutation that invalidates those tags makes this page refetch itself.
      providesTags: (result) => [
        { type: 'Cars' as const, id: LIST_ID },
        ...(result?.items ?? []).map((car) => ({ type: 'Car' as const, id: car.id })),
      ],
    }),
    getAllCars: builder.query<Car[], void>({
      query: () => ENDPOINTS.garage,
      providesTags: [{ type: 'Cars', id: ALL_ID }],
    }),
    createCar: builder.mutation<Car, CarDraft>({
      query: (body) => ({ url: ENDPOINTS.garage, method: 'POST', body }),
      invalidatesTags: [
        { type: 'Cars', id: LIST_ID },
        { type: 'Cars', id: ALL_ID },
      ],
    }),
    updateCar: builder.mutation<Car, { id: number; draft: CarDraft }>({
      query: ({ id, draft }) => ({
        url: `${ENDPOINTS.garage}/${id}`,
        method: 'PUT',
        body: draft,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Car', id },
        { type: 'Cars', id: LIST_ID },
        { type: 'Cars', id: ALL_ID },
      ],
    }),
    deleteCar: builder.mutation<void, number>({
      query: (id) => ({ url: `${ENDPOINTS.garage}/${id}`, method: 'DELETE' }),
      invalidatesTags: [
        { type: 'Cars', id: LIST_ID },
        { type: 'Cars', id: ALL_ID },
      ],
    }),
  }),
});

export const { useGetCarsQuery, useGetAllCarsQuery, useCreateCarMutation, useUpdateCarMutation } =
  garageApi;
