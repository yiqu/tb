import { DateTime } from 'luxon';

import { API_STATUS_TEXT, API_STATUS_TIME_ZONE, API_STATUS_TIME_FORMAT } from '../constants/api-status.constants';

/** `Dec 21, 2026, 11:02:15 AM EST` for an epoch ms, in `API_STATUS_TIME_ZONE`. */
export function formatApiStatusCheckedAt(checkedAt: number): string {
  return DateTime.fromMillis(checkedAt, { zone: API_STATUS_TIME_ZONE }).toFormat(API_STATUS_TIME_FORMAT);
}

/** `42 ms`, or "No response" when the check failed. */
export function formatApiStatusResponseTime(responseTimeMs: number | null): string {
  return responseTimeMs === null ? API_STATUS_TEXT.noResponseTime : `${Math.round(responseTimeMs)} ms`;
}

/** `60 seconds`, `1 second`, `5 minutes`: the check interval in words. */
export function formatApiStatusInterval(intervalMs: number): string {
  const seconds: number = Math.round(intervalMs / 1000);
  if (seconds % 60 === 0 && seconds >= 120) {
    return `${seconds / 60} minutes`;
  }
  return seconds === 1 ? '1 second' : `${seconds} seconds`;
}
