# Developer Guide - VidTube

This document is intended for project contributors and internal developers. End‑user facing docs remain in `README.md` and `TROUBLESHOOTING.md` (those files are unchanged). This guide adds deeper implementation notes, database schema references, and operational procedures.

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Backend File Structure](#backend-file-structure)
- [Frontend File Structure](#frontend-file-structure)
- [Environment Variables](#environment-variables)
- [Database Schemas](#database-schemas)
- [Request / Response Conventions](#request--response-conventions)
- [Authentication & Authorization](#authentication--authorization)
- [Video Lifecycle](#video-lifecycle)
- [Like System](#like-system)
- [Watch History](#watch-history)
- [Cloudinary Asset Management](#cloudinary-asset-management)
- [Purge / Maintenance Operations](#purge--maintenance-operations)
- [Coding Standards](#coding-standards)
- [Error Handling Strategy](#error-handling-strategy)
- [Performance Considerations](#performance-considerations)
- [Future Enhancements](#future-enhancements)

---

## Architecture Overview

VidTube is a classic split-stack application:

- **Backend:** Node.js (ESM) + Express 5 + MongoDB (Mongoose) acts as an auth, data, and media metadata API.
- **Frontend:** Next.js 14 App Router (React 18) handles SSR/ISR + client hydration.
- **Storage:** Cloudinary for media assets (video + thumbnails). MongoDB stores only metadata & URLs.
- **Auth:** JWT (access + refresh) delivered via HttpOnly cookies.

### Runtime Flow (Video Fetch)

1. Client requests `/api/v1/videos` (or filtered) → Aggregation joins owner details → returns structured objects.
2. Watch page requests `/api/v1/videos/:id` → aggregation + fallback + view increment + like count.
3. Frontend plays media directly from Cloudinary via secure/public URL.

---

## Tech Stack

Backend:

- Express 5.1
- Mongoose 8
- Cloudinary SDK
- Multer for multipart upload
- JWT (jsonwebtoken)
- dotenv, cors, cookie-parser

Frontend:

- Next.js 14 (App Router)
- Tailwind CSS (line clamp built-in v3.3+)
- SWR for future incremental fetching (placeholder)
- date-fns for time formatting

---

## Backend File Structure

```text
src/
  app.js                # Express app setup (CORS, JSON, static, cookies, routes)
  index.js              # Entry: env load, DB connect, start server
  constants.js          # Shared constants (DB_NAME)
  controllers/          # Route handlers (business logic)
  db/index.js           # Mongo connection logic
  middlewares/          # auth, error, multer, etc.
  models/               # Mongoose schemas
  routes/               # Express routers per resource
  utils/                # Helpers (Cloudinary, ApiError/Response, asyncHandler)
  .env / .env.sample    # Environment configuration
scripts/
  purge-videos.js       # Destructive maintenance script
```

---

## Frontend File Structure

```text
frontend-react/
  app/                  # App Router pages
    layout.jsx          # Root layout
    page.jsx            # Home (lists videos)
    watch/[id]/page.jsx # Watch page (uses client wrapper)
  components/           # Reusable UI + logic components
  context/              # AuthProvider & shared state
  lib/                  # API clients & helpers
  public/images/        # Static images (fallback avatar/thumbnail)
  next.config.js        # Next configuration (image remotePatterns)
  tailwind.config.js    # Tailwind customization
```

---

## Environment Variables

Primary (from `src/.env`):

```env
PORT=8000
MONGO_URI=...
CORS_ORIGIN=http://localhost:3000
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
ACCESS_TOKEN_SECRET=...
REFRESH_TOKEN_SECRET=...
ALLOW_DANGEROUS_ACTIONS=false
```
Notes:

- `ALLOW_DANGEROUS_ACTIONS` must be `true` to enable purge endpoints or scripts.
- Avoid trailing slashes in `CORS_ORIGIN` to prevent mismatch.

---

## Database Schemas
### User

Key fields:

- `username`, `email`, `fullname`
- `avatar` (object: url, public_id)
- `watchHistory: [ObjectId<Video>]`
- Password hashed (bcrypt)

### Video

Fields:

- `title`, `description`, `duration`
- `videoFile { url, public_id }`
- `thumbnail { url, public_id }`
- `views` (incremented on watch)
- `isPublished` (defaults true via controller logic)
- `owner: ObjectId<User>`

Indexes:

- Text index on `title`, `description`

### Like

Union-like design: `video | comment | tweet` + `likedBy`

Sparse unique compound indexes prevent duplicates.

### Comment, Playlist, Subscription, Tweet
(Structure similar to conventional relational mapping via ObjectId references.)

---

## Request / Response Conventions
All success responses use `ApiResponse(statusCode, data, message)` producing:
```json
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Human readable"
}
```
Errors thrown with `ApiError(status, message)` are unified in the global error handler.

---

## Authentication & Authorization
- Access token: short-lived (configured externally), stored as HttpOnly cookie.
- Refresh token: longer-lived, rotated on refresh (if implemented fully; placeholder logic available).
- `verifyJWT` reads token from cookies, headers, or body gracefully.
- Future enhancement: Add role claims (e.g., `isAdmin`) for sensitive operations.

---

## Video Lifecycle
1. Upload request (multipart: `videoFile`, `thumbnail`).
2. Files streamed to temp disk via Multer.
3. Uploaded to Cloudinary (`resource_type:auto`).
4. DB entry created with Cloudinary URLs & public IDs; `isPublished:true`.
5. On watch: view count increments asynchronously, history appended, like count resolved.

---
## Like System
- Toggle endpoint: POST `/api/v1/likes/toggle/v/:videoId`.
- Controller checks existence then create/delete Like.
- Aggregations in listing + detail now embed `likes` property.
- NOTE: For high scale, consider pre-aggregated counters or Redis.

---
## Watch History
- Stored in `user.watchHistory` via `$addToSet` to avoid duplicates.
- Retrieval aggregates videos with owner details.
- Potential optimization: limit size or store timestamp per watch (future).

---
## Cloudinary Asset Management
Utilities in `utils/cloudinary.js`:
- `upload_cloudinary(path)` auto-detects resource type.
- `delete_from_cloudinary(public_id)` abstracts deletion.
Failure strategy: log & continue; temp files always unlinked after upload attempt.

---
## Purge / Maintenance Operations
### Script

Run: `npm run purge:videos`

Requirements:

- `ALLOW_DANGEROUS_ACTIONS=true` in `src/.env`

Process:

- Connects to DB
- Iterates videos → deletes Cloudinary video + thumbnail → removes related likes → deletes video doc
- Reports count purged

### API Endpoint

`DELETE /api/v1/videos/purge/all` (requires auth + env flag)

Use only in development / controlled environments.

---
## Coding Standards
- ES Modules (type:module) throughout.
- Prefer `asyncHandler` wrapper for async controllers.
- Keep controllers lean: validation + orchestration (no direct business constants scattered).
- Use early returns for validation errors.
- Avoid throwing raw errors; always wrap in `ApiError`.

### Naming
- Filenames: `resource.controller.js` / `resource.route.js` / `resource.models.js`.
- Variables: `camelCase`; constants: `UPPER_SNAKE_CASE`.

---
## Error Handling Strategy
- Central middleware normalizes structure.
- Logs warnings for non-fatal fallbacks (e.g., invalid ObjectId, missing aggregation result).
- Avoids leaking stack traces in production.

---
## Performance Considerations
Current:
- Aggregation lookups on listing pages.
- Like counts computed with additional aggregation (O(n) videos listing). Acceptable for low-mid scale.
Future:
- Cache like counts in Video doc or in-memory store.
- Add pagination metadata caching for anonymous home page.
- Implement CDN or Cloudinary transformations for thumbnails.

---
## Future Enhancements
- Role-based authorization (admin, moderator)
- Comment threading & moderation queue
- Playlist CRUD & ordering
- Search relevance (weighted text scores)
- Transcoding pipeline & adaptive streaming (HLS)
- Rate limiting & request logging (winston + morgan)
- E2E tests (Playwright) & integration tests (Jest + Supertest)

---
## Developer Onboarding Checklist
1. Clone repo & install dependencies.
2. Copy `src/.env.sample` → `src/.env` and fill credentials.
3. Enable Cloudinary account + API keys.
4. Run `npm run dev` (backend + frontend).
5. Upload a test video; verify appearance on home & watch page.
6. Toggle like; confirm `likes` count increments.
7. (Optional) Purge using `ALLOW_DANGEROUS_ACTIONS=true` and `npm run purge:videos`.

---
Need more? Open an issue or extend this guide.
