'use client';

import { useQuery } from '@tanstack/react-query';

import { useApiStatusIsHydrated } from './useApiStatusIsHydrated';
import { fetchApiStatusSnapshot } from '../api/api-status.api';
import { API_STATUS_QUERY_KEY, API_STATUS_REFRESH_INTERVAL_MS } from '../constants/api-status.constants';

import type { ApiStatusSnapshot } from '../models/api-status.models';

interface UseApiStatusResult {
  /** The latest check, or `undefined` until the first one has finished. */
  snapshot: ApiStatusSnapshot | undefined;
  /** A check is running right now. */
  isChecking: boolean;
  /** Runs a check now. */
  recheck: () => void;
}

/**
 * The live API status. It checks the heartbeat endpoint when first used and then again every
 * `API_STATUS_REFRESH_INTERVAL_MS` while the tab is in view.
 *
 * Every component that calls this shares one TanStack query, so the top nav button, its hover card
 * and the status page always show the same check and only one request is made for all of them.
 * No retries: a failed request is itself the answer (see `fetchApiStatusSnapshot`).
 * The snapshot stays `undefined` until hydration is over (see `useApiStatusIsHydrated`).
 */
export function useApiStatus(): UseApiStatusResult {
  const isHydrated: boolean = useApiStatusIsHydrated();
  const { data, isFetching, refetch } = useQuery<ApiStatusSnapshot>({
    queryKey: API_STATUS_QUERY_KEY,
    queryFn: fetchApiStatusSnapshot,
    staleTime: API_STATUS_REFRESH_INTERVAL_MS,
    refetchInterval: API_STATUS_REFRESH_INTERVAL_MS,
    retry: false,
  });

  const recheck = () => {
    void refetch();
  };

  return { snapshot: isHydrated ? data : undefined, isChecking: isFetching, recheck };
}
