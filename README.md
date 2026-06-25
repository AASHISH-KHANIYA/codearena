# CodeArena

A real-time competitive coding platform. Two coders battle live on the same problem — first to solve it wins ELO rating.

## Project Structure

```
codearena/
├── backend/    # Node.js + Express + Socket.IO API
└── frontend/   # React + Vite SPA
```

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI and JWT_SECRET in .env
npm install
npm run seed   # seed sample problems (run once)
npm run dev    # starts on :4000
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:4000
npm install
npm run dev    # starts on :5173
```

Open http://localhost:5173 → Register → Dashboard → Find a Match.

## Environment Variables

See `backend/.env.example` and `frontend/.env.example` for all required vars.

## Tech Stack

- **Backend**: Node.js 18+, Express, Socket.IO, MongoDB (Mongoose), JWT, bcryptjs
- **Frontend**: React 18, Vite, React Router, Framer Motion, socket.io-client
- **Code Execution**: [Piston API](https://github.com/engineer-man/piston) (free, no key needed)
