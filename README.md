# Northline Roofing — Config-Driven Estimator & Owner Panel

A two-surface app for Northline Roofing & Exteriors:

- **Public estimator** (`/`) — a mobile-first, multi-step wizard a homeowner
  completes to get an instant cost range. Every question, label, option, and
  rate is fetched from the API at runtime; nothing pricing-related is
  hardcoded in the frontend.
- **Owner panel** (`/admin`) — a login-gated dashboard where Dale or Marcus
  can edit rates/multipliers, turn questions on or off, and view captured
  leads with the answers that produced their estimate.

**Live demo:** `<ADD YOUR DEPLOYED FRONTEND URL HERE>`
**Owner panel:** `<ADD YOUR DEPLOYED FRONTEND URL>/admin/login`
**Test login:** `admin` / `roofing2026!` (or whatever you set in `ADMIN_USERNAME` / `ADMIN_PASSWORD`)

## Stack

- **Frontend:** React + Vite, Tailwind CSS, React Router
- **Backend:** Node.js + Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT in an httpOnly cookie, guarding all `/api/admin/*` routes

## Project structure

```
roof-estimator/
├── server/        Express API, Mongoose models, calculation engine
└── client/        React (Vite) frontend — public estimator + owner panel
```

## Running locally (from a clean clone)

### 1. Prerequisites
- Node.js 18+
- A MongoDB connection string (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works,
  or run `mongod` locally)

### 2. Backend

```bash
cd server
cp .env.example .env
# edit .env — set MONGO_URI, JWT_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD
npm install
npm run seed     # loads the seed config (v3) + seed leads + owner account
npm run dev      # starts the API on http://localhost:4000
```

### 3. Frontend

```bash
cd client
cp .env.example .env   # VITE_API_URL=http://localhost:4000/api
npm install
npm run dev             # starts the app on http://localhost:5173
```

Visit `http://localhost:5173` for the public estimator and
`http://localhost:5173/admin/login` for the owner panel.

## Environment variables

**server/.env**
| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `PORT` | API port (default 4000) |
| `JWT_SECRET` | Signs owner-panel session tokens |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Used by `npm run seed` to create the owner login |
| `CLIENT_ORIGIN` | Comma-separated allowed CORS origins (your deployed frontend URL) |

**client/.env**
| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the deployed API, e.g. `https://your-api.onrender.com/api` |

## API summary

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/config` | Public | Active questions + business info |
| POST | `/api/estimate` | Public | Validates answers, calculates estimate, stores lead |
| POST | `/api/auth/login` | Public | Owner login |
| POST | `/api/auth/logout` | Owner | Clears session |
| GET | `/api/admin/config` | Owner | Full config incl. inactive questions |
| PUT | `/api/admin/config` | Owner | Saves edits as a new config version |
| GET | `/api/admin/leads` | Owner | All captured leads |

See `DECISIONS.md` for the pricing formula and the reasoning behind these choices.
