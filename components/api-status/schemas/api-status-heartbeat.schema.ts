import { z } from 'zod';

import { API_STATUS_SERVICE_STATUS } from '../constants/api-status.constants';

/** One service behind the API that the heartbeat endpoint checked, e.g. the database. */
export const apiStatusHeartbeatServiceSchema = z.object({
  /** Stable id, e.g. `database`. */
  id: z.string().min(1),
  /** Name shown in the UI, e.g. `Database`. */
  name: z.string().min(1),
  status: z.enum([API_STATUS_SERVICE_STATUS.operational, API_STATUS_SERVICE_STATUS.outage]),
  /** How long the check took, or `null` when it failed. */
  responseTimeMs: z.number().nonnegative().nullable(),
});

/**
 * The JSON body of the heartbeat endpoint (`API_STATUS_HEARTBEAT_URL`). The endpoint answers 200 when
 * every service is operational and 503 when one is down, with this same body both times.
 */
export const apiStatusHeartbeatSchema = z.object({
  /** ISO time of the check on the server. */
  checkedAt: z.string().min(1),
  services: z.array(apiStatusHeartbeatServiceSchema),
});

export type ApiStatusHeartbeatService = z.infer<typeof apiStatusHeartbeatServiceSchema>;
export type ApiStatusHeartbeat = z.infer<typeof apiStatusHeartbeatSchema>;
