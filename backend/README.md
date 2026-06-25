# CodeArena — Backend

Node + Express + Socket.IO + MongoDB backend powering CodeArena.

---

## Quick start (local dev)

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env
# (then edit .env — see "Environment" below)

# 3. Seed problems
npm run seed

# 4. Run
npm run dev          # auto-reloads on file changes
# or:
npm start            # production-style
```

Server boots on `http://localhost:4000`.
Health check: `curl http://localhost:4000/health`

---

## Environment

Edit `.env`. Required:

| Var | What it is |
|-----|------------|
| `PORT` | API port. Default 4000. |
| `CORS_ORIGIN` | Comma-separated frontend origins. e.g. `http://localhost:5173,https://codearena.vercel.app` |
| `MONGO_URI` | MongoDB connection string. Use Atlas free tier (steps below). |
| `JWT_SECRET` | Long random string. Generate: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `PISTON_URL` | Default `https://emkc.org/api/v2/piston` (free public). Can self-host Piston later. |

---

## Setting up MongoDB Atlas (free tier — 5 minutes)

1. Sign up at https://www.mongodb.com/cloud/atlas/register
2. Create a cluster → pick **M0 (Free)** → AWS / closest region → "Create"
3. Wait ~3 min for cluster to provision
4. **Database Access** → Add new user → username + password (save these)
5. **Network Access** → Add IP → "Allow access from anywhere" (`0.0.0.0/0`)
   *(Tighten this for production, fine for hackathon)*
6. **Connect** → "Drivers" → copy the connection string. Looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
7. Replace `<username>`, `<password>` and add a database name before the `?`:
   ```
   mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/codearena?retryWrites=true&w=majority
   ```
8. Paste into `MONGO_URI=` in your `.env`

---

## Project structure

```
src/
├── index.js               # Express + Socket.IO bootstrap
├── config/
│   ├── env.js             # Single source of env vars
│   └── db.js              # Mongo connection
├── models/
│   ├── User.js            # auth + rating + xp/level
│   ├── Problem.js         # problem bank
│   ├── Match.js           # ranked / room match history
│   └── SoloRun.js         # solo practice history
├── middleware/
│   └── auth.js            # JWT verify (REST + helper for sockets)
├── routes/                # REST endpoints
│   ├── auth.js            # register / login / me
│   ├── problems.js        # list / fetch (test cases hidden)
│   ├── solo.js            # list / save / stats
│   ├── match.js           # match history
│   └── leaderboard.js     # top players
├── services/
│   ├── codeExecutor.js    # Piston wrapper (JS + Python live; C++/Java mocked)
│   ├── elo.js             # rating math
│   └── matchmaker.js      # in-memory FIFO queue per category
├── socket/
│   ├── index.js           # io setup + JWT auth
│   ├── matchmaking.js     # mm:join / mm:found
│   ├── duel.js            # timer, run, submit, end, ELO update
│   └── rooms.js           # room:create / room:join / solo:start
└── utils/
    └── seed.js            # populates problems
```

---

## REST API

All authenticated routes need `Authorization: Bearer <token>`.

### Public
| Method | Path | Body / Query | Returns |
|--------|------|--------------|---------|
| POST | `/api/auth/register` | `{username, email, password}` | `{token, user}` |
| POST | `/api/auth/login` | `{emailOrUsername, password}` | `{token, user}` |
| GET  | `/api/problems` | `?category=&difficulty=` | `{problems[]}` (no testCases) |
| GET  | `/api/problems/:slug` | — | `{problem}` (no testCases) |
| GET  | `/api/leaderboard` | `?limit=` | `{leaderboard[]}` |

### Authenticated
| Method | Path | Body / Query | Returns |
|--------|------|--------------|---------|
| GET  | `/api/auth/me` | — | `{user}` |
| GET  | `/api/solo` | `?limit=` | `{runs[]}` |
| GET  | `/api/solo/stats` | — | `{total,accepted,avgScore,...}` |
| POST | `/api/solo` | `{problemSlug,...}` | `{run}` |
| GET  | `/api/matches/me` | `?limit=` | `{matches[]}` |

---

## Socket.IO protocol

**Connect with auth:**
```js
import { io } from 'socket.io-client';
const socket = io(API_URL, { auth: { token: jwt } });
```

### Matchmaking (ranked)
| Direction | Event | Payload |
|-----------|-------|---------|
| → server  | `mm:join` | `{ category }` |
| → server  | `mm:cancel` | — |
| ← client  | `mm:waiting` | `{ category, position }` |
| ← client  | `mm:found` | `{ duelId, opponent, problem }` |
| ← client  | `mm:cancelled` | — |
| ← client  | `mm:error` | `{ message }` |

### Friendly rooms
| Direction | Event | Payload |
|-----------|-------|---------|
| → server  | `room:create` | `{ category, difficulty? }` |
| → server  | `room:join` | `{ code }` |
| ← client  | `room:created` | `{ code, category, difficulty }` |
| ← client  | `room:joined` | `{ duelId, code, opponent, problem }` |
| ← client  | `room:error` | `{ message }` |

### Solo
| Direction | Event | Payload |
|-----------|-------|---------|
| → server  | `solo:start` | `{ category, difficulty }` |
| ← client  | `solo:started` | `{ duelId, problem }` |

### Duel (active match)
| Direction | Event | Payload |
|-----------|-------|---------|
| ← client  | `duel:started` | `{ duelId, durationSec }` |
| → server  | `duel:typing` | `{ length }` |
| ← client  | `duel:opponent-typing` | `{ length }` |
| → server  | `duel:run` | `{ language, code }` |
| ← client  | `duel:run-result` | `{ results, passed, total, ... }` |
| ← client  | `duel:opponent-ran` | `{ passed, total }` |
| → server  | `duel:submit` | `{ language, code }` |
| ← client  | `duel:submit-ack` | `{ verdict, score, passed, total, run }` |
| ← client  | `duel:opponent-submitted` | `{ passed, total }` |
| → server  | `duel:surrender` | — |
| ← client  | `duel:ended` | `{ reason, mode, you, opponent, youWin, draw, durationSec }` |
| ← client  | `duel:error` | `{ message }` |

---

## Code execution

We use the public **Piston API** (https://emkc.org/api/v2/piston). Free, no auth.

- **JavaScript & Python:** real per-test-case grading via auto-generated runner
- **C++ & Java:** placeholder (returns optimistic pass). Implement a per-language harness if you need real grading. The pattern lives in `services/codeExecutor.js`.

### Self-hosting Piston (optional, removes rate limits)

```bash
docker run --rm -d --name piston -p 2000:2000 ghcr.io/engineer-man/piston
# then in .env:
PISTON_URL=http://localhost:2000/api/v2
# install runtimes you need (one-time):
docker exec piston piston install javascript
docker exec piston piston install python
```

---

## Deployment

### Backend → Render (free tier, ~5 min)
1. Push repo to GitHub
2. https://dashboard.render.com/ → "New +" → Web Service → connect repo
3. Settings:
   - **Build:** `npm install`
   - **Start:** `npm start`
   - **Environment:** Node
4. Add env vars (copy from your `.env`, set `CORS_ORIGIN` to your Vercel URL)
5. Deploy. URL like `https://codearena-api.onrender.com`

> **Free tier note:** Render's free instances sleep after 15 min idle and websockets drop. Fine for demo. For always-on, upgrade or use Railway/Fly.io.

### Backend → Railway (alternative, more reliable)
1. https://railway.app → New Project → Deploy from GitHub
2. Add env vars, deploy. Done.

### Frontend → Vercel
1. https://vercel.com → New Project → import the frontend repo
2. Set env var `VITE_API_URL` = your backend URL
3. Deploy

### Final wiring
Once deployed, set:
- Backend: `CORS_ORIGIN=https://your-app.vercel.app` (no trailing slash)
- Frontend: `VITE_API_URL=https://codearena-api.onrender.com`

---

## Testing it locally

```bash
# Register a user
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","email":"a@a.com","password":"hunter22"}'

# Login (returns token)
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"emailOrUsername":"alice","password":"hunter22"}'

# List problems
curl http://localhost:4000/api/problems

# Authed endpoint
curl http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer <token-from-login>"
```

---

## Troubleshooting

- **`MONGO_URI` not connecting:** double-check your IP is whitelisted in Atlas Network Access, and the password has no `<>` brackets in `.env`.
- **CORS error in browser:** `CORS_ORIGIN` must exactly match the frontend URL (scheme + host + port, no trailing slash).
- **Piston says "language not supported":** runtime version may have changed. Check https://emkc.org/api/v2/piston/runtimes and update versions in `codeExecutor.js`.
- **Sockets disconnect on Render free tier:** the instance sleeps. Either keep the page open with a heartbeat, upgrade tier, or use Railway/Fly.io.

---

## Where to extend

- **Better matchmaking:** swap `services/matchmaker.js` to match by rating proximity, or move to Redis for multi-process.
- **Anti-cheat:** server-side execution is already authoritative. Add input length limits, rate-limiting per socket, code similarity detection.
- **Spectator mode:** broadcast `duel:state` to a public room, users can `socket.join('duel:<id>:spectators')`.
- **Real C++/Java grading:** in `codeExecutor.js`, add a harness pattern per language. The Piston call already supports them.
