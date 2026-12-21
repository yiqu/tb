import { apiStatusHeartbeatSchema } from '../schemas/api-status-heartbeat.schema';
import {
  API_STATUS_HEARTBEAT_URL,
  API_STATUS_API_SERVICE_ID,
  API_STATUS_OVERALL_STATUS,
  API_STATUS_SERVICE_STATUS,
  API_STATUS_API_SERVICE_NAME,
  API_STATUS_REQUEST_TIMEOUT_MS,
} from '../constants/api-status.constants';

import type { ApiStatusService, ApiStatusSnapshot } from '../models/api-status.models';
import type { ApiStatusHeartbeat, ApiStatusHeartbeatService } from '../schemas/api-status-heartbeat.schema';

/**
 * Calls the heartbeat endpoint once and turns the answer into what the UI shows.
 *
 * It never throws: an endpoint that cannot be reached, times out or answers with something else than
 * a 200 or 503 with a heartbeat body IS the result of the check (the API is down), not a failed check.
 */
export async function fetchApiStatusSnapshot(): Promise<ApiStatusSnapshot> {
  const startedAt: number = performance.now();

  try {
    const response: Response = await fetch(API_STATUS_HEARTBEAT_URL, {
      cache: 'no-store',
      signal: AbortSignal.timeout(API_STATUS_REQUEST_TIMEOUT_MS),
    });
    // a 503 still carries a heartbeat body: the API answered, a service behind it is down.
    // Any other status is not a heartbeat (e.g. a 401 or 500 from something in front of the API).
    if (response.status !== 200 && response.status !== 503) {
      throw new Error(`Unexpected heartbeat status ${response.status}`);
    }
    const heartbeat: ApiStatusHeartbeat = apiStatusHeartbeatSchema.parse(await response.json());
    const responseTimeMs: number = Math.round(performance.now() - startedAt);

    const apiService: ApiStatusService = {
      id: API_STATUS_API_SERVICE_ID,
      name: API_STATUS_API_SERVICE_NAME,
      status: API_STATUS_SERVICE_STATUS.operational,
      responseTimeMs,
    };
    const isEveryServiceUp: boolean = heartbeat.services.every((service: ApiStatusHeartbeatService) => {
      return service.status === API_STATUS_SERVICE_STATUS.operational;
    });

    return {
      overall: isEveryServiceUp ? API_STATUS_OVERALL_STATUS.operational : API_STATUS_OVERALL_STATUS.degraded,
      services: [apiService, ...heartbeat.services],
      checkedAt: Date.now(),
    };
  } catch {
    return {
      overall: API_STATUS_OVERALL_STATUS.outage,
      services: [
        {
          id: API_STATUS_API_SERVICE_ID,
          name: API_STATUS_API_SERVICE_NAME,
          status: API_STATUS_SERVICE_STATUS.outage,
          responseTimeMs: null,
        },
      ],
      checkedAt: Date.now(),
    };
  }
}
