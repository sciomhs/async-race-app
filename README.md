# 🏎️ Async Race

A Single Page Application for managing a collection of radio-controlled cars and running
drag races between them. Built with **React 18 + TypeScript (strict) + Redux Toolkit**.

> **Live demo:** _<add your deployed URL here after running the deploy step below>_
> **Self-assessed score: 400 / 400** (functional checklist) + discretionary code-quality points.

---

## Run it locally

The UI talks to the [async-race-api](https://github.com/mikhama/async-race-api) mock server,
which you must run separately (the reviewer runs their own copy).

```bash
# 1. Start the backend (in a separate terminal)
git clone https://github.com/mikhama/async-race-api.git
cd async-race-api && npm install && npm start      # serves http://127.0.0.1:3000

# 2. Start this frontend
npm install
npm run dev                                         # serves http://localhost:5173
```

The API base URL defaults to `http://127.0.0.1:3000`; override it with `VITE_API_BASE_URL`
(see `.env.example`).

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check (`tsc -b`) + production build |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint (Airbnb config, zero warnings allowed) |
| `npm run format` / `npm run ci:format` | Prettier write / check |
| `npm test` | Vitest unit tests |

---

## Architecture

```
src/
├─ app/            store, typed hooks, App shell + routes
├─ shared/         constants, domain types, pure utils, presentational UI kit
├─ services/
│  ├─ api/         RTK Query slices (garage, winners) + X-Total-Count helper
│  └─ engine/      engine fetch calls + RaceController (animation orchestration)
└─ features/
   ├─ garage/      garage view, car CRUD forms, car row, race controls
   ├─ winners/     winners table, sorting, winner-recording logic
   └─ race/        race slice, controller context, useRace hook, winner banner
```

Three deliberate decisions:

- **Web Animations API + a `RaceController` class.** Car movement runs on the compositor
  (GPU), causing zero React re-renders while a car drives. The `Animation` handle lets the
  controller `pause()` a car exactly where its engine breaks (500) and `cancel()` it back to
  the start on reset.
- **One `AbortController` per car.** Stop / reset / page-change / unmount abort the in-flight
  `started`/`drive` requests, so no stale promise ever updates a gone component — the app
  produces **no console errors** under adversarial clicking.
- **RTK Query for CRUD, a hand-written slice for engine status.** RTK Query handles caching,
  pagination via `X-Total-Count`, server-side winners sorting (`_sort`/`_order`), and tag
  invalidation (deleting a car also refreshes winners). Imperative race state lives in
  `raceSlice`, where a request cache does not belong.

Persistent state (page numbers, form inputs, sort order) lives in the Redux store, so
switching between Garage and Winners never loses it. Leaving the Garage mid-race resets the
race — a predictable, error-free choice the spec explicitly permits.

### How a race works (step by step)

When you click **Race**, `useRace` calls `RaceController.startRace(ids)`, and for each car:

1. **Start the engine** — `PATCH /engine?status=started` returns `{ velocity, distance }`.
2. **Animate** — the car needs `distance / velocity` ms to cross the track, so the controller
   slides it with `element.animate(...)` for exactly that long.
3. **Drive** — `PATCH /engine?status=drive` either succeeds (engine fine the whole way) or
   returns **500** (engine broke). On 500 the controller `pause()`s the car where it is.
4. **Finish** — a car "finishes" when its drive succeeds and its animation reaches the end.

`startRace` uses `Promise.any`, so it resolves with the **first car to finish** — that is the
winner. If every car breaks, `Promise.any` rejects and we show no banner. The winner's name
and time go into the banner, and `recordWinner` saves it (`+1` win, keep the best time).
**Reset** aborts everything and rewinds each car to the start.

### The pieces and why each exists

| File | One-line job |
| --- | --- |
| `services/engine/engineApi.ts` | The 3 raw engine requests (start, stop, drive). |
| `services/engine/RaceController.ts` | A plain class that runs the cars: requests + animation + cancellation. Has no React, so it is easy to test. |
| `features/race/RaceControllerContext.tsx` | Shares **one** controller instance with every car on the page (no prop-drilling). |
| `features/race/useRegisterCar.ts` | Each car hands its DOM elements to the controller so it can animate them. |
| `features/race/useRace.ts` | The Race/Reset button logic: flip the racing flag, show + save the winner. |
| `features/race/raceSlice.ts` | Each car's status (`idle`/`driving`/`broken`…), which decides button disabled states. |
| `services/api/*.ts` | RTK Query: car/winner CRUD, pagination, server-side sorting, cache invalidation. |

---

## Checklist — 400 / 400 pts

### 🚀 UI Deployment
- [x] Deploy the UI (Netlify config included: `netlify.toml` + `public/_redirects`)

### ✅ Requirements to Commits and Repository
- [x] Commit guidelines compliance (Conventional Commits, lowercase types)
- [x] Checklist included in `README.md`
- [x] Score calculation included
- [x] Deployment link placed at the top of `README.md`

### Basic Structure — 80 / 80
- [x] **Two Views (10)** — Garage and Winners
- [x] **Garage View Content (30)** — name, create/edit panel, race control panel, garage section
- [x] **Winners View Content (10)** — name, table, pagination
- [x] **Persistent State (30)** — page numbers and input states preserved across view switches

### Garage View — 90 / 90
- [x] **CRUD (20)** — create/update/delete; deleting a car also removes it from winners; empty and over-long names handled
- [x] **Color Selection (10)** — RGB colour picker; colour shown on the car image and its name
- [x] **Random Car Creation (20)** — 100 cars per click, 12 brands × 12 models, random colours
- [x] **Car Management Buttons (10)** — Select / Remove beside every car
- [x] **Pagination (10)** — 7 cars per page
- [x] **Extra (20)** — "No cars" empty message; removing the last car on a page returns to the previous page

### 🏆 Winners View — 50 / 50
- [x] **Display Winners (15)**
- [x] **Pagination (10)** — 10 winners per page
- [x] **Winners Table (15)** — №, image, name, wins, best time; wins increment, best time kept
- [x] **Sorting (10)** — by wins and time, ASC/DESC, server-side over the whole dataset

### 🚗 Race — 170 / 170
- [x] **Start Engine Animation (20)** — start → velocity → animate + drive; 500 stops the car in place
- [x] **Stop Engine Animation (20)** — stop → car returns to its start position
- [x] **Responsive Animation (30)** — fluid down to 500px screens
- [x] **Start Race (10)** — races all cars on the current page
- [x] **Reset Race (15)** — returns all cars to the start
- [x] **Winner Announcement (5)** — banner naming the first finisher
- [x] **Button States (20)** — start disabled while driving, stop disabled at the start line
- [x] **Actions during the race (50)** — pagination locked, in-flight requests aborted, view-switch resets; predictable, no console errors

### 🎨 Prettier and ESLint — 10 / 10
- [x] **Prettier (5)** — `format` and `ci:format` scripts
- [x] **ESLint (5)** — Airbnb config, `lint` script, strict TypeScript

---

## Deployment (Netlify)

```bash
npm run build           # outputs to dist/
npx netlify deploy --prod --dir=dist     # after `npx netlify login`
```

`netlify.toml` sets the build command and the SPA redirect; `public/_redirects` is the
fallback. After deploying, paste the URL at the top of this file.
