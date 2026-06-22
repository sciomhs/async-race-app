import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { FetchBaseQueryMeta } from '@reduxjs/toolkit/query';
import { API_BASE_URL, TOTAL_COUNT_HEADER } from '@/shared/constants';

/* Shared base query for every RTK Query slice that talks to the mock server. */
export const baseQuery = fetchBaseQuery({ baseUrl: API_BASE_URL });

/* Reads the total record count from the X-Total-Count header, with a fallback. */
export function readTotalCount(meta: FetchBaseQueryMeta | undefined, fallback: number): number {
  const header = meta?.response?.headers.get(TOTAL_COUNT_HEADER);
  return header != null ? Number(header) : fallback;
}
