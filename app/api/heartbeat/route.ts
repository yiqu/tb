import { connection } from 'next/server';

import { DateTime } from 'luxon';

import prisma from '@/lib/prisma';
import { EST_TIME_ZONE } from '@/lib/general.utils';
import { API_STATUS_SERVICE_STATUS } from '@/components/api-status/constants/api-status.constants';

import type { ApiStatusHeartbeat, ApiStatusHeartbeatService } from '@/components/api-status/schemas/api-status-heartbeat.schema';

/**
 * A service that has not answered by then counts as down, so the heartbeat itself always answers quickly.
 * Keep it below the browser's `API_STATUS_REQUEST_TIMEOUT_MS` (10 seconds), see the note there.
 */
const SERVICE_CHECK_TIMEOUT_MS = 5 * 1000;

/** Rejects when `check` takes longer than `SERVICE_CHECK_TIMEOUT_MS`. */
async function withTimeout(check: Promise<unknown>): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error('Service check timed out'));
    }, SERVICE_CHECK_TIMEOUT_MS);
  });
  try {
    await Promise.race([check, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The newest ping, while it is still running. `withTimeout` stops waiting after 5 seconds but cannot
 * cancel the ping, so requests that arrive within those 5 seconds join it instead of starting their own.
 * A ping older than that has already been counted as down and is not joined: the next request starts a
 * fresh one, so a recovery shows even when the old ping never settles. While the database hangs that
 * means one new database command every 5 seconds per server instance, however many requests arrive.
 */
let pendingDatabasePing: Promise<unknown> | null = null;
let pendingDatabasePingStartedAt: number = 0;

/** The cheapest round trip to MongoDB: no collection is read. */
function pingDatabase(): Promise<unknown> {
  const isPendingPingTimedOut: boolean = performance.now() - pendingDatabasePingStartedAt >= SERVICE_CHECK_TIMEOUT_MS;
  if (pendingDatabasePing === null || isPendingPingTimedOut) {
    const ping: Promise<unknown> = prisma.$runCommandRaw({ ping: 1 }).finally(() => {
      // a newer ping may have replaced this one by the time it settles
      if (pendingDatabasePing === ping) {
        pendingDatabasePing = null;
      }
    });
    pendingDatabasePing = ping;
    pendingDatabasePingStartedAt = performance.now();
  }
  return pendingDatabasePing;
}

async function checkDatabase(): Promise<ApiStatusHeartbeatService> {
  const startedAt: number = performance.now();
  try {
    await withTimeout(pingDatabase());
    return {
      id: 'database',
      name: 'Database',
      status: API_STATUS_SERVICE_STATUS.operational,
      responseTimeMs: Math.round(performance.now() - startedAt),
    };
  } catch {
    return { id: 'database', name: 'Database', status: API_STATUS_SERVICE_STATUS.outage, responseTimeMs: null };
  }
}

/**
 * `GET /api/heartbeat`: answers when the API is up, and reports the services behind it.
 * 200 when every service is operational, 503 when one is down, with the same JSON body both times
 * (`apiStatusHeartbeatSchema`). To watch another service, add its check to `services`.
 */
export async function GET() {
  // a heartbeat is only true at request time, so it must never be prerendered
  await connection();

  const services: ApiStatusHeartbeatService[] = await Promise.all([checkDatabase()]);
  const heartbeat: ApiStatusHeartbeat = { checkedAt: DateTime.now().setZone(EST_TIME_ZONE).toISO() ?? '', services };
  const isEveryServiceUp: boolean = services.every((service: ApiStatusHeartbeatService) => {
    return service.status === API_STATUS_SERVICE_STATUS.operational;
  });

  return Response.json(heartbeat, {
    status: isEveryServiceUp ? 200 : 503,
    headers: { 'Cache-Control': 'no-store' },
  });
}
