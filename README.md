# CodeArena

A real-time competitive coding platform built for head-to-head problem solving. Two players get matched, given the same problem, and race to solve it within a time limit. ELO ratings update after every match.

---

## Stack

- **Frontend** — React 18, Vite
- **Backend** — Node.js, Express, Socket.IO
- **Database** — MongoDB
- **Code Execution** — Python 3 via subprocess (no external API)
- **Infrastructure** — Docker, Docker Compose

---

## How It Works

Players queue for a duel or practice solo. The backend matches players by ELO rating and assigns both the same problem. Code is written in the browser, submitted, and executed server-side against hidden test cases. Results come back in real time. The winner gains ELO, the loser drops.

Code execution runs entirely inside the backend container — no Judge0, no Piston, no third-party API. Python solutions are written to a temp file, run with a 10-second timeout, and the output is parsed against expected test case results.

---

## Getting Started

**Prerequisites:** Docker Desktop installed and running.

```bash
git clone https://github.com/AASHISH-KHANIYA/codearena.git
cd codearena
cp backend/.env.example backend/.env
```

Fill in `backend/.env`:

```
MONGO_URI=mongodb://mongo:27017/codearena
JWT_SECRET=your_secret_here
```

Then:

```bash
docker compose up --build
```

Seed the database with problems:

```bash
docker exec codearena-out-backend-1 node src/utils/seed.js
```

App runs at `http://localhost:3000`.

---

## Project Structure

```
codearena/
├── backend/
│   ├── src/
│   │   ├── config/        # database and environment setup
│   │   ├── models/        # mongoose schemas
│   │   ├── routes/        # REST endpoints
│   │   ├── services/      # code execution, ELO, credits
│   │   ├── socket/        # real-time duel and matchmaking logic
│   │   └── utils/         # database seeder
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── Dockerfile
└── docker-compose.yml
```

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `MONGO_URI` | yes | — | MongoDB connection string |
| `JWT_SECRET` | yes | — | Secret for signing tokens |
| `JWT_EXPIRES_IN` | no | `7d` | Token expiry |
| `PORT` | no | `4000` | Backend port |
| `DUEL_DURATION_SEC` | no | `480` | Time limit per duel in seconds |
| `ELO_K_FACTOR` | no | `32` | ELO sensitivity |

---

## Notes

Only Python is supported as a submission language. JavaScript, C++, and Java tabs have been removed from the UI pending proper sandboxing support.

The platform was built as a hackathon project at NIT Delhi.
