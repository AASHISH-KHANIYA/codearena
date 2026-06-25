# CodeArena

> **Where Coders Battle Live** — a real-time competitive coding arena.

A premium frontend for a hackathon-grade coding-duel platform. Built with React + Vite and designed with a luxury dark / gold aesthetic inspired by LeetCode, Valorant, Chess.com, and Apple UI.

The frontend is structured to be **backend-ready**: services layer, Socket.IO hook, auth context, and route protection are all wired to mock data today and swap to real APIs with one-file changes.

---

## Quick Start

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) — Vite will auto-open it for you.

```bash
npm run build      # production build → dist/
npm run preview    # preview the build
```

> **Node 18+** required.

---

## What's Inside

### 8 fully-built pages

| Route | Page | Purpose |
|---|---|---|
| `/` | Landing | Hero · Features · How It Works · Stats · Footer |
| `/auth` | Auth | Tabbed login / register split layout |
| `/dashboard` | Dashboard | Rank · Level · Playstyle · Recent matches · Quick actions · Daily challenges · Live battles |
| `/duel` | Duel | The core feature — players, VS, problem, code editor, live metrics, top/bottom bars |
| `/leaderboard` | Leaderboard | Podium for top 3 + full standings table |
| `/rankings` | Rankings | All 7 tier badges with ELO thresholds |
| `/profile` | Profile | Identity card · stats grid · weekly bars · accuracy & speed sparklines |
| `/history` | History | Filterable match archive with win / loss styling |

Plus widgets: **Match Found popup**, **Online Users counter**, **Live Battles sidebar**.

---

## Tech Stack

- **React 18** + **Vite 5**
- **React Router 6** for routing with a `PrivateRoute` guard
- **Framer Motion** for page transitions, scroll reveals, popups, VS pulse
- **React Icons** (Heroicons + Font Awesome) for iconography
- **Plain CSS** with a token-based design system (no Tailwind, no CSS-in-JS) — easy to read, easy to extend
- **Custom SVG charts** on the Profile page (no chart library needed)

---

## Design System

Defined entirely in `src/index.css`. Key tokens:

```css
--bg-base:        #0a0a0b   /* matte black */
--bg-elev-1..3:             /* charcoal layers */
--gold:           #d4af37
--gold-bright:    #f5d061
--text-primary:   #f5f5f7
--text-secondary: #a1a1aa
--text-muted:     #6b6b75
```

**Fonts**

- Display: **Syncopate** (futuristic, esports)
- Body: **Manrope**
- Mono: **JetBrains Mono**

All fonts are loaded from Google Fonts in `index.html`.

**Reusable utilities**: `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-outline-gold`, `.card`, `.glass`, `.badge`, `.eyebrow`, `.gold-text`, `.field-input`, `.container`, `.section`.

---

## Project Structure

```
codearena/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx              # entry — wraps app in Router + AuthProvider
    ├── App.jsx               # routes + PrivateRoute guard
    ├── index.css             # 🎨 design system: tokens, reset, primitives
    │
    ├── assets/               # static images (empty by default)
    │
    ├── components/
    │   ├── layout/
    │   │   ├── PublicNavbar.jsx       # landing-page nav
    │   │   ├── DashboardNavbar.jsx    # authenticated nav with profile menu
    │   │   └── Footer.jsx
    │   ├── ui/
    │   │   ├── Logo.jsx
    │   │   ├── Avatar.jsx             # initials-based, deterministic gradient
    │   │   ├── RankBadge.jsx
    │   │   ├── ProgressBar.jsx
    │   │   ├── Counter.jsx            # animated count-up via IntersectionObserver
    │   │   └── PageTransition.jsx     # framer-motion page fade
    │   ├── landing/
    │   │   ├── Hero.jsx               # animated code particles + code preview card
    │   │   ├── Features.jsx           # 6 hover-lift feature cards
    │   │   ├── HowItWorks.jsx         # 6-step timeline
    │   │   └── Stats.jsx              # animated counters in glass card
    │   ├── dashboard/
    │   │   └── DashboardWidgets.jsx   # RankCard, LevelCard, PlaystyleCard, etc.
    │   ├── duel/
    │   │   └── DuelComponents.jsx     # PlayerCard, VsSymbol, ProblemPanel, CodeEditor, MetricsPanel, top/bottom bars
    │   └── widgets/
    │       └── Widgets.jsx            # LiveBattles, MatchFoundPopup, OnlineUsers
    │
    ├── pages/
    │   ├── Landing.jsx
    │   ├── Auth.jsx
    │   ├── Dashboard.jsx
    │   ├── Duel.jsx
    │   ├── Leaderboard.jsx
    │   ├── Rankings.jsx
    │   ├── Profile.jsx
    │   └── History.jsx
    │
    ├── context/
    │   └── AuthContext.jsx           # user session + login/register/logout
    │
    ├── hooks/
    │   └── useSocket.js              # Socket.IO placeholder (see below)
    │
    ├── services/
    │   ├── api.js                    # fetch wrapper with bearer token
    │   ├── authService.js            # mock login/register → swap to api.post()
    │   └── duelService.js            # queue / run / submit
    │
    └── data/
        └── mockData.js               # leaderboard, ranks, history, problems
```

Every component has its own `.css` file living next to the `.jsx`. CSS is BEM-ish without strict rules — class names are scoped by feature prefix (`hero-`, `duel-`, `lb-`, `hist-`, `rk-`, etc.).

---

## Backend Integration Guide

Every backend touchpoint is already abstracted. Connecting your real backend is a series of small, safe edits:

### 1. Auth — `src/services/authService.js`

Replace the mocked `login` / `register` functions with real API calls. The `TODO` comments show exactly where:

```js
// Before (mock):
const user = buildMockUser({ email });

// After:
const data = await api.post('/auth/login', { email, password }, { auth: false });
localStorage.setItem('codearena_token', data.token);
return data.user;
```

The rest of the app reads the user via `useAuth()` and won't need any changes.

### 2. HTTP — `src/services/api.js`

Set your backend URL via env variable:

```bash
# .env.local
VITE_API_URL=https://api.your-backend.com
VITE_SOCKET_URL=wss://api.your-backend.com
```

The `api` object already attaches the bearer token from localStorage and handles JSON / errors.

### 3. Real-time — `src/hooks/useSocket.js`

Install the client:

```bash
npm i socket.io-client
```

Then replace the body of `connect()`:

```js
import { io } from 'socket.io-client';

const socket = io(import.meta.env.VITE_SOCKET_URL, {
  auth: { token: localStorage.getItem('codearena_token') },
});
```

Wire up `on` / `emit` to `socket.on` / `socket.emit`. The hook already returns the right shape — your components don't change.

**Expected events** (already documented in the file):

- `matchFound` — `{ duelId, opponent, problem }`
- `timerUpdate` — `{ remainingMs }`
- `opponentTyped` — `{ progress, wpm }`
- `scoreUpdate` — `{ you, opponent }`
- `winnerDeclared` — `{ winnerId, deltaRating }`

### 4. Duel logic — `src/services/duelService.js`

Same pattern: each method has a clear `await fakeDelay(...)` body to replace with `api.post(...)`.

---

## Customization

**Change the brand color** — edit two CSS variables in `src/index.css`:

```css
--gold:        #d4af37;   /* primary */
--gold-bright: #f5d061;   /* hover/highlight */
```

Everything (buttons, badges, logo, glows, hover states) updates instantly.

**Change the fonts** — swap the Google Fonts link in `index.html`, then update `--font-display`, `--font-body`, `--font-mono` in `index.css`.

**Add a new page**:

1. Create `src/pages/MyPage.jsx` (wrap content in `<PageTransition>` + `<DashboardNavbar />`).
2. Add a `<Route>` to `App.jsx`. Wrap with `<PrivateRoute>` if it needs auth.
3. Add a link to `NAV_LINKS` in `DashboardNavbar.jsx`.

---

## Demo Flow (No Backend)

1. Land on `/` — full marketing page.
2. Click **Get Started** → register with anything (mock accepts it).
3. You're routed to `/dashboard`. The "Demo: trigger Match Found popup" button at the bottom previews the matchmaking modal.
4. Navigate freely between Duel, Leaderboard, Rankings, History, Profile.
5. The Duel page has a **live countdown** and a **working** code editor (typing actually updates the textarea — language switcher reloads starter code).

---

## Notes for Hackathon Judges

- **Single-page React** with a typed-but-friendly mental model.
- **Zero placeholder content** — every page has real-looking data, not lorem ipsum.
- **Responsive**: tested breakpoints at 1280, 1080, 880, 700, 600, 420.
- **Accessibility**: semantic HTML, ARIA labels on icon-only buttons, keyboard-focusable inputs, sufficient contrast on all gold-on-black surfaces.
- **Performance**: zero heavy dependencies. No chart library — sparklines are hand-rolled SVG. Total bundle is small.

---

## License

MIT — built for the hackathon. Use it, fork it, ship it.

---

**Tagline credit**: *"Where Coders Battle Live."*
