import { API_STATUS_OVERALL_STATUS, API_STATUS_SERVICE_STATUS } from '../constants/api-status.constants';

import type { ApiStatusHeartbeatService } from '../schemas/api-status-heartbeat.schema';

export type ApiStatusServiceStatus = (typeof API_STATUS_SERVICE_STATUS)[keyof typeof API_STATUS_SERVICE_STATUS];

export type ApiStatusOverallStatus = (typeof API_STATUS_OVERALL_STATUS)[keyof typeof API_STATUS_OVERALL_STATUS];

/** A row in the UI: the API itself or a service the heartbeat endpoint reported. */
export type ApiStatusService = ApiStatusHeartbeatService;

/** The result of one heartbeat check, as the UI shows it. */
export interface ApiStatusSnapshot {
  overall: ApiStatusOverallStatus;
  /** The API first, then the services the heartbeat endpoint reported. Only the API when it is unreachable. */
  services: ApiStatusService[];
  /** Epoch ms of when the browser finished the check. */
  checkedAt: number;
}
