# Cron Job Integration Guide

This project already exposes the HTTP endpoints you need for hands‑off scheduling with cron-job.org (or any similar scheduler). Once deployed, these routes become publicly accessible HTTPS APIs that cron-job.org can call on a fixed cadence so you never have to press the “Play” button in the UI.

## Available APIs

| Endpoint | Method | Description | Notes |
| --- | --- | --- | --- |
| `/api/services` | `GET` | Returns the full list of mock services with their current state (status, last run, duration, message, etc.). | Defined in `app/api/services/route.ts`. |
| `/api/services/:id` | `GET`/`POST` | Legacy per-ID trigger. Still available if you want to hit a specific service by path. | Defined in `app/api/services/[id]/route.ts`. |
| `/api/jobs/run` | `GET`/`POST` | **Preferred:** static path that executes a service when you supply `job=<id>` (query string) or `{ "jobId": "<id>" }` in the JSON body. | Defined in `app/api/jobs/run/route.ts`. |

### Quick Reference

- `GET /api/services` → list every service and current status.
- `GET /api/services/<id>` → trigger one service by ID via the URL (replace `<id>` with a real ID from the list below—no dynamic segments are required).
- `POST /api/services/<id>` → same as above but allows headers/body if needed.
- `GET /api/jobs/run?job=<id>` → static handler if you prefer to keep the URL constant and pass the ID in the query string.
- `POST /api/jobs/run` with `{ "jobId": "<id>" }` → same handler but sends the ID in JSON (ideal for cron-job.org payloads).

You can still add custom job-specific routes (for example `/api/jobs/db-backup`) by creating additional files under `app/api`. As long as they respond with JSON/HTTP status codes, cron-job.org can schedule them.

### Ready-to-use Cron URLs (per service)

Replace `<your-domain>` with your deployment host and copy any of the following URLs directly into cron-job.org:

| Service ID | Description | URL to call |
| --- | --- | --- |
| `service-1` | User Data Sync | `https://<your-domain>/api/services/service-1` |
| `service-2` | Daily Report Gen | `https://<your-domain>/api/services/service-2` |
| `service-3` | Cache Cleanup | `https://<your-domain>/api/services/service-3` |
| `service-4` | Email Queue | `https://<your-domain>/api/services/service-4` |
| `service-5` | Payment Retry | `https://<your-domain>/api/services/service-5` |
| `service-6` | Log Rotation | `https://<your-domain>/api/services/service-6` |
| `service-7` | Backup DB | `https://<your-domain>/api/services/service-7` |
| `service-8` | Analytics Agg | `https://<your-domain>/api/services/service-8` |
| `service-9` | Sitemap Build | `https://<your-domain>/api/services/service-9` |
| `service-10` | Image Optimize | `https://<your-domain>/api/services/service-10` |
| `service-11` | Token Refresh | `https://<your-domain>/api/services/service-11` |
| `service-12` | Audit Log Archive | `https://<your-domain>/api/services/service-12` |
| `service-13` | Health Check | `https://<your-domain>/api/services/service-13` |
| `service-14` | Inventory Sync | `https://<your-domain>/api/services/service-14` |
| `service-15` | Price Update | `https://<your-domain>/api/services/service-15` |
| `service-16` | Notification Batch | `https://<your-domain>/api/services/service-16` |
| `service-17` | Session Prune | `https://<your-domain>/api/services/service-17` |
| `service-18` | Metrics Export | `https://<your-domain>/api/services/service-18` |
| `service-19` | GDPR Compliance | `https://<your-domain>/api/services/service-19` |
| `service-20` | System Update | `https://<your-domain>/api/services/service-20` |

Set up a cron entry per service you need. Each URL is completely static—no route parameters or query strings—so it works cleanly in cron-job.org.

### Sample Trigger Request

```
POST https://<your-domain>/api/jobs/run
Authorization: Bearer <token>   # optional
Content-Type: application/json

{
  "jobId": "service-1"
}
```

Response (simplified):

```json
{
  "success": true,
  "message": "Task completed successfully",
  "data": {
    "id": "service-1",
    "status": "success",
    "lastDuration": 1320,
    "lastMessage": "Task completed successfully"
  }
}
```

## Deployment Steps

1. **Deploy the Next.js app** (Vercel, Netlify, Railway, etc.). Ensure the resulting domain exposes the API routes above over HTTPS.
2. **(Optional) Protect sensitive jobs** by requiring a token:
   - Accept a header like `Authorization: Bearer …` in your route.
   - Validate it before performing the job logic.
3. **Verify endpoints** with `curl`/Postman to confirm they return the expected JSON before wiring in cron-job.org.

## cron-job.org Setup

1. Sign in at [console.cron-job.org](https://console.cron-job.org/dashboard).
2. Choose **Cronjobs → Create Cronjob**.
3. Fill in:
   - **URL:** `https://<your-domain>/api/jobs/run?job=service-1` (or send the `jobId` inside the JSON body).
   - **Request Method:** `GET` or `POST` (must match what your handler expects).
   - **Headers / Body:** add `Authorization` headers or JSON payloads if required.
   - **Schedule:** set how often the job should run (every minute, hourly, daily, etc.).
4. Save the cron job. cron-job.org will now call your API automatically on the defined cadence. Check their dashboard logs to confirm execution results.

Repeat the process for each distinct service/job you need to automate. No client-side changes are required—everything runs through the deployed API routes.

