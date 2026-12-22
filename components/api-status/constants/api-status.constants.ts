/**
 * Everything the API status feature can be tuned with. When the feature is copied into another
 * project, this is the file to change.
 */

/** `GET`: the heartbeat endpoint that is checked. In this project it is `app/api/heartbeat/route.ts`. */
export const API_STATUS_HEARTBEAT_URL = '/api/heartbeat';

/** The status page. The top nav button's popover links to it. */
export const API_STATUS_PAGE_URL = '/api-status';

/** TanStack Query key. The button, its popover and the page share it, so they show the same check. */
export const API_STATUS_QUERY_KEY = ['api-status-heartbeat'] as const;

/** How often the heartbeat is checked again while the tab is in view. */
export const API_STATUS_REFRESH_INTERVAL_MS = 60 * 1000;

/**
 * A heartbeat that takes longer than this counts as unreachable.
 * Keep it above the endpoint's own service timeout (`SERVICE_CHECK_TIMEOUT_MS` in app/api/heartbeat/route.ts,
 * 5 seconds): otherwise the browser gives up first and a slow database shows as "API Unreachable"
 * instead of "Partial Outage".
 */
export const API_STATUS_REQUEST_TIMEOUT_MS = 10 * 1000;

/** The time zone "Last checked" is shown in. */
export const API_STATUS_TIME_ZONE = 'America/New_York';

/** Luxon format of "Last checked", e.g. `Dec 21, 2026, 11:02:15 AM EST`. */
export const API_STATUS_TIME_FORMAT = 'MMM d, yyyy, h:mm:ss a ZZZZ';

/** The state of one service. */
export const API_STATUS_SERVICE_STATUS = {
  operational: 'operational',
  outage: 'outage',
} as const;

/** The state of everything together. `degraded`: the API answers, but a service behind it is down. */
export const API_STATUS_OVERALL_STATUS = {
  operational: 'operational',
  degraded: 'degraded',
  outage: 'outage',
} as const;

/** The API itself is listed as the first service. Its response time is the round trip of the heartbeat request. */
export const API_STATUS_API_SERVICE_ID = 'api';
export const API_STATUS_API_SERVICE_NAME = 'API';

export const API_STATUS_TEXT = {
  title: 'API Status',
  overall: {
    operational: 'All Systems Operational',
    degraded: 'Partial Outage',
    outage: 'API Unreachable',
  },
  service: {
    operational: 'Operational',
    outage: 'Down',
  },
  recheck: 'Check now',
  checking: 'Checking the API status',
  lastChecked: 'Last checked:',
  responseTime: 'Response time',
  noResponseTime: 'No response',
  endpoint: 'Endpoint',
  interval: 'Checked every',
  services: 'Services',
  viewPage: 'View status page',
} as const;

/** Text colors per state. Plain Tailwind palette colors, so they work in any project. */
export const API_STATUS_COLOR_CLASS = {
  operational: 'text-green-800 dark:text-green-600',
  degraded: 'text-amber-700 dark:text-amber-500',
  outage: 'text-red-800 dark:text-red-400',
} as const;
