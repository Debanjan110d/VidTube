# Changelog
All notable changes are documented here. Dates use YYYY-MM-DD.

## [Unreleased]
- Playlist management
- Comment threading & moderation
- Role-based authorization (admin)
- Search & recommendation system
- Rate limiting & structured logging

## [2025-10-01] Added Documentation & Maintenance Ops
### Added
- `DEVELOPER_GUIDE.md` for deep architectural & schema insights
- `CHANGELOG.md` (this file) and documentation index section in README
- Purge script `scripts/purge-videos.js` and `npm run purge:videos`
- Like counts to video listings and detail endpoint
- Watch page client wrapper with graceful fallback & retry

### Changed
- `README.md` reorganized: environment setup, feature overview, scripts, doc links
- Next.js image configuration (remotePatterns) to include Cloudinary `http` & `https`
- Removed deprecated Tailwind line clamp plugin (built-in since v3.3)
- `getVideoById` improved ObjectId handling (constructor + fallback)
- Aggregated video list now ignores invalid `userId` query instead of erroring

### Fixed
- Watch page crash: “Class constructor ObjectId cannot be invoked without 'new'”
- 500 home page error due to unconfigured `res.cloudinary.com` protocol mismatch
- Potential empty feed when invalid `userId` was supplied

### Security / Safety
- Added `ALLOW_DANGEROUS_ACTIONS` env guard around purge operations

## [2025-09-30] Video & Auth Stabilization
### Added
- Auto-publish uploaded videos (isPublished default via controller)
- Video watch history population
- Fallback `findById` path in video retrieval

### Changed
- Unified ApiResponse structure (statusCode, data, message)
- Relaxed unpublished filter for troubleshooting watch issues

### Fixed
- Invalid ObjectId handling in listing & watch endpoints
- Access token header / cookie parsing robustness in auth middleware

## [2025-09-29] Upload & Cloudinary Improvements
### Added
- Cloudinary upload logging & path normalization
- Thumbnail + video mandatory validation

### Fixed
- Draft videos not showing (was isPublished:false)
- File path separator issues on Windows

## [2025-09-28] Auth & Token Flow
### Added
- Auto-login post registration (sets cookies)
- Consistent cookie options (sameSite + secure logic)

### Fixed
- 400 register failures (mismatched ApiResponse signature)
- Undefined accessToken extraction errors

## [2025-09-27] Core Setup
### Added
- Combined `npm run dev` (concurrently backend + frontend)
- CORS origin allowlist w/ credential support
- Base project scaffolding, error middleware, environment validation

---
Guiding Principles:
- Keep destructive actions behind explicit flags.
- Favor additive docs over replacing core README context.
- Traceability: every notable behavioral change gets an entry here.
