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
 * The database check that is running right now, if any. Requests that arrive meanwhile join it and
 * share its deadline, instead of starting their own ping. The check settles within 5 seconds either
 * way, so the next request after it starts a fresh ping and a recovery shows even when an old ping
 * never settles (`withTimeout` stops waiting for a ping but cannot cancel it). While the database hangs
 * that means one new database command every 5 seconds per server instance, however many requests arrive.
 */
let pendingDatabaseCheck: Promise<void> | null = null;

/** The cheapest round trip to MongoDB: no collection is read. */
function pingDatabase(): Promise<void> {
  pendingDatabaseCheck ??= withTimeout(prisma.$runCommandRaw({ ping: 1 })).finally(() => {
    pendingDatabaseCheck = null;
  });
  return pendingDatabaseCheck;
}

async function checkDatabase(): Promise<ApiStatusHeartbeatService> {
  const startedAt: number = performance.now();
  try {
    await pingDatabase();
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
