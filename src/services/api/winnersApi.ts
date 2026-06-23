import { createApi } from '@reduxjs/toolkit/query/react';
import { ENDPOINTS, WINNERS_PER_PAGE } from '@/shared/constants';
import type { Page, Winner, WinnersQuery } from '@/shared/types';
import { baseQuery, readTotalCount } from './http';

const LIST_ID = 'LIST';
const NOT_FOUND = 404;

/* RTK Query slice for winners. Sorting is delegated to the server via
 * _sort/_order query params so the whole dataset is ordered, not just a page. */
export const winnersApi = createApi({
  reducerPath: 'winnersApi',
  baseQuery,
  tagTypes: ['Winners', 'Winner'],
  endpoints: (builder) => ({
    getWinners: builder.query<Page<Winner>, WinnersQuery>({
      // Sorting is done by the SERVER (_sort/_order), so the whole table is
      // ordered, not just the 10 rows on screen. _page/_limit do the paging.
      query: ({ page, sort, order }) => ({
        url: ENDPOINTS.winners,
        params: { _page: page, _limit: WINNERS_PER_PAGE, _sort: sort, _order: order },
      }),
      transformResponse: (items: Winner[], meta) => ({
        items,
        total: readTotalCount(meta, items.length),
      }),
      providesTags: [{ type: 'Winners', id: LIST_ID }],
    }),
    getWinnerById: builder.query<Winner | null, number>({
      // A custom queryFn so a 404 (car never won) becomes `null` instead of an
      // error — recordWinner uses that to decide between create and update.
      queryFn: async (id, _api, _opts, fetchWithBQ) => {
        const result = await fetchWithBQ(`${ENDPOINTS.winners}/${id}`);
        if (result.error) {
          if (result.error.status === NOT_FOUND) return { data: null };
          return { error: result.error };
        }
        return { data: result.data as Winner };
      },
      providesTags: (_result, _error, id) => [{ type: 'Winner', id }],
    }),
    createWinner: builder.mutation<Winner, Winner>({
      query: (body) => ({ url: ENDPOINTS.winners, method: 'POST', body }),
      invalidatesTags: [{ type: 'Winners', id: LIST_ID }],
    }),
    updateWinner: builder.mutation<Winner, Winner>({
      query: ({ id, wins, time }) => ({
        url: `${ENDPOINTS.winners}/${id}`,
        method: 'PUT',
        body: { wins, time },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Winner', id },
        { type: 'Winners', id: LIST_ID },
      ],
    }),
    deleteWinner: builder.mutation<void, number>({
      query: (id) => ({ url: `${ENDPOINTS.winners}/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Winners', id: LIST_ID }],
    }),
  }),
});

export const { useGetWinnersQuery } = winnersApi;
