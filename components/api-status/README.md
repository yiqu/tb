# API status

A drop-in "is the API up?" feature. It checks a heartbeat endpoint and shows the result in three places
that always agree, because they share one TanStack query:

- `<ApiStatusButton />`: an icon button (green check, amber warning or red cloud). Hovering it opens a
  summary with every service, its response time and a recheck button. Clicking it goes to the status page.
- `<ApiStatusPanel />`: the content of the status page. An overall card ("All Systems Operational",
  "Partial Outage" or "API Unreachable", when it was last checked, a "Check now" button) and one card per service.
- `<ApiStatusIcon />`: only the live icon, for anywhere else.

The check runs when the first of them mounts, then every 60 seconds while the tab is in view.

In this project the button is in the top nav (`components/top-nav/TopNavRightActionButtons.tsx`), the
panel is the `/api-status` page (`app/(base)/api-status/page.tsx`) and the endpoint is
`app/api/heartbeat/route.ts`.

## Using it in another project

1. Copy this folder.
2. Copy `app/api/heartbeat/route.ts` and adapt its checks (here it uses this project's Prisma client from
   `@/lib/prisma` and `EST_TIME_ZONE` from `@/lib/general.utils`), or point `API_STATUS_HEARTBEAT_URL` at
   an endpoint that answers with the body below.
3. Drop in the pieces:

```tsx
import ApiStatusPanel from '@/components/api-status/components/ApiStatusPanel';
import ApiStatusButton from '@/components/api-status/components/ApiStatusButton';

// in a header
<ApiStatusButton />
<ApiStatusButton href="/status" hoverCardClassName="z-60" />

// on the status page
<ApiStatusPanel />
```

Everything the browser side can be tuned with is in **`constants/api-status.constants.ts`**: the endpoint URL,
the page URL, the check interval, the request timeout, the time zone and format of "Last checked", every text
and the colors. The server side (which services are checked and their 5 second timeout) is in the route file.

What the folder needs from the project: a TanStack Query `QueryClientProvider` above the components,
`zod`, `luxon`, `lucide-react`, `next/link`, the shadcn `button`, `badge`, `card`, `hover-card`,
`separator` and `skeleton` components with `cn` from `@/lib/utils`, and this project's `Typography`,
`RowStack` and `ColumnStack`.

## The heartbeat endpoint

`GET /api/heartbeat`. It answers **200** when every service is operational and **503** when one is down,
with the same JSON body both times (`schemas/api-status-heartbeat.schema.ts`):

```json
{
  "checkedAt": "2026-12-21T11:02:49.099-05:00",
  "services": [{ "id": "database", "name": "Database", "status": "operational", "responseTimeMs": 3 }]
}
```

`status` is `operational` or `outage`, and `responseTimeMs` is `null` when the check failed. The UI lists
whatever services the endpoint reports, so watching another service only takes one more check in the
route's `services` array. The route here pings MongoDB (`{ ping: 1 }`, no collection is read) and counts
it as down after 5 seconds, so the heartbeat itself always answers quickly. Requests on the same
server instance that arrive within those 5 seconds share that check. A ping that is still running after
them is not joined: the next request starts a fresh one.

## How a check becomes a status

`api/api-status.api.ts` calls the endpoint and never throws:

| What happened | Overall | Services shown |
| --- | --- | --- |
| A heartbeat body, every service operational | All Systems Operational | API, then the reported services |
| A heartbeat body, a service is down (the 503) | Partial Outage | API (up), then the reported services |
| No answer, a timeout (10 s), a status other than 200 or 503, or any other body | API Unreachable | API (down) |

The API row is added by the browser: its response time is the round trip of the heartbeat request.

## Files

| Folder | What is in it |
| --- | --- |
| `api/` | `fetchApiStatusSnapshot`, the one request |
| `components/` | One display component per file. Entry points: `ApiStatusButton`, `ApiStatusPanel`, `ApiStatusIcon` |
| `constants/` | URLs, timings, texts and colors |
| `hooks/` | `useApiStatus` (the shared query) and `useApiStatusIsHydrated` (why the first paint is a skeleton) |
| `models/` | The types the UI works with |
| `schemas/` | The Zod schema of the heartbeat body |
| `utils/` | Formatting of the time, response time and interval |
