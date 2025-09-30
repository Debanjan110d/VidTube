# VidTube

A modern YouTube‑inspired full‑stack video platform (Node.js + Express + MongoDB + Next.js).  
**Developed by Debanjan Dutta**

---
## � Documentation Index
| Doc | Purpose |
|-----|---------|
| [README](./README.md) | Quick start, high‑level overview |
| [DEVELOPER_GUIDE](./DEVELOPER_GUIDE.md) | In‑depth architecture, schemas, lifecycle details |
| [TROUBLESHOOTING](./TROUBLESHOOTING.md) | Common errors & fixes |
| [CHANGELOG](./CHANGELOG.md) | Versioned history of changes |
| [LICENSE](./LICENSE) | Project license |

> Need more internal detail? Start with the **Developer Guide**, then consult the **Changelog** for recent evolution.

## �🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd project-yt
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `src/.env.sample` to `src/.env`
   - Configure MongoDB, Cloudinary & JWT secrets (see below)

4. **Start the development server**
   ```bash
   npm run dev
   ```

Backend API starts on `http://localhost:8000` and Next.js frontend on `http://localhost:3000` when using `npm run dev`.

## 📋 Environment Setup

Create / edit `src/.env`:

```env
PORT=8000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net
CORS_ORIGIN=http://localhost:3000

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

# Auth (generate long random strings)
ACCESS_TOKEN_SECRET=replace_with_long_access_secret
REFRESH_TOKEN_SECRET=replace_with_long_refresh_secret

# Safety flag for destructive ops (keep false unless purging locally)
ALLOW_DANGEROUS_ACTIONS=false
```

Optional: set `ALLOW_DANGEROUS_ACTIONS=true` only when running purge scripts (see Maintenance section).

## 🛠️ Troubleshooting
Head over to **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** for: MongoDB connectivity, env loading, CORS, JWT problems, and more.

## 📁 Project Structure

```text
project-yt/
├── README.md
├── CHANGELOG.md                 # Versioned history
├── DEVELOPER_GUIDE.md           # In-depth internal documentation
├── TROUBLESHOOTING.md           # Common issues & fixes
├── package.json                 # Root scripts (combined dev, purge)
├── scripts/
│   └── purge-videos.js          # Destructive purge (videos + Cloudinary + likes)
├── src/                         # Backend (Express API)
│   ├── app.js                   # Express configuration
│   ├── index.js                 # Entry (env load + DB connect)
│   ├── constants.js             # DB_NAME, shared constants
│   ├── controllers/             # Business logic per resource
│   ├── db/                      # Mongo connection logic
│   ├── middlewares/             # auth, error handler, multer, etc.
│   ├── models/                  # Mongoose Schemas (User, Video, Like, ...)
│   ├── routes/                  # Express routers
│   ├── utils/                   # Helpers (Cloudinary, ApiError, ApiResponse)
│   ├── .env.sample              # Template env vars
│   └── .env                     # Local sensitive env vars (ignored)
├── frontend-react/              # Next.js 14 (App Router) frontend
│   ├── app/                     # Pages & layouts
│   │   ├── page.jsx             # Home feed
│   │   ├── watch/[id]/page.jsx  # Video watch (client wrapper + fetch)
│   │   └── ...other routes
│   ├── components/              # UI + logic components (VideoPlayer, VideoCard, etc.)
│   ├── context/                 # AuthProvider
│   ├── lib/                     # API client wrappers (videos, users, likes)
│   ├── public/images/           # Static fallback assets
│   ├── next.config.js           # Image remotePatterns (Cloudinary)
│   ├── tailwind.config.js       # Design tokens
│   └── package.json             # Frontend dependencies
└── public/                      # Backend static serve path (if any)
```

See **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)** for deeper architectural anatomy.

## ✅ Feature Overview

### Core Implemented
- Robust JWT auth (login, register, cookie tokens, optional refresh)
- Video upload (Multer → Cloudinary) with automatic publish
- Watch page with fallback + view increment + like count
- Like toggle system (unique per user/video) + dynamic counts in listings
- Watch history (unique append)
- Cloudinary asset management helpers (upload/delete)
- Unified API response & error schema
- Developer maintenance purge (script + endpoint guarded by env flag)
- CORS with origin allowlist & cookie credentials

### Tooling & DX
- Combined `npm run dev` (backend + frontend via concurrently)
- Added `purge:videos` script (safe‑guarded) for clean resets
- Detailed internal developer guide & troubleshooting docs

### In Progress / Planned
- Playlists & subscriptions enrichment UI
- Comments threading + moderation
- Search & basic recommendations
- Role-based authorization (admin actions)
- Metrics / logging & rate limiting

> Full historical detail: see **[CHANGELOG.md](./CHANGELOG.md)**

## 🛠️ Available Scripts

- `npm start` – Start backend only (production mode)
- `npm run dev` – Start backend (nodemon) + frontend (Next.js) concurrently
- `npm run dev:backend` – Backend only (watch mode)
- `npm run dev:frontend` – Frontend only
- `npm run purge:videos` – Destructive purge (requires `ALLOW_DANGEROUS_ACTIONS=true`)
- `npm test` – (Reserved for future test suite)

## 🔧 Development Notes (Sample Excerpt)

### User Controller Validation
The user registration includes robust validation:

```javascript
// Validates all required fields are present and not empty/whitespace
if ([fullname, email, username, password].some((field) => field?.trim() === "")) {
    throw new ApiError(400, "All fields are required")
}

// Prevents duplicate users by checking email and username
const existedUser = await User.findOne({
    $or: [{ username }, { email }]
})
```

**Key Features:**
- Optional chaining (`?.`) for safe property access
- `Array.some()` for efficient validation checking
- MongoDB `$or` operator for duplicate prevention
- Consistent error handling with custom ApiError class

### Route Setup & Debugging (August 27, 2025)

**Recent Progress:**
- Multer middleware (`upload`) exported as a named export and correctly imported in routes
- User route file (`user.route.js`) set up with Express Router
- Fixed export error: `SyntaxError: Export 'userRoute' is not defined in module` by ensuring router is declared before export
- Fixed reference error: `ReferenceError: upload is not defined` by importing `upload` middleware

**Debugging Tips:**
- Always declare and initialize variables before exporting
- Use named imports for named exports (e.g., `{ upload }`)
- Read error messages for file and line number clues
- Restart nodemon after making code changes

**Next Steps:**
- Implement user registration route logic
- Continue improving error handling and validation in routes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License - see [LICENSE](./LICENSE).

---
### 🔄 Changelog Snapshot
See the full **[CHANGELOG](./CHANGELOG.md)**. Recent highlights:
- Added video like counts & watch page resilience
- Introduced purge script & dangerous action guard
- Improved image loading (Next.js remotePatterns) & removed deprecated Tailwind plugin
- Added Developer Guide & expanded documentation index

---
### 🧪 Feedback / Issues
Open an issue or PR if you spot a bug, have performance concerns, or want to propose a feature. Contributions welcome!
