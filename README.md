# Campus Event Hub

A full-stack web application built with **React**, **Express.js** and **MongoDB** for the Web Frameworks
submission. It lets students browse campus events, register for them, and gives organisers a dashboard
with summary statistics, charts and full CRUD management.

---

## Features

| Requirement | Where it is implemented |
| --- | --- |
| React components, props, state, event handling | Every component in `frontend/src/components` and `frontend/src/pages` |
| Well-structured Express backend with routes/endpoints | `backend/routes` mounted under `/api` in `backend/server.js` |
| Functional MongoDB connection | `backend/config/db.js` + Mongoose schemas in `backend/models` |
| Improved dashboard with navigation, data and summary info | `frontend/src/pages/Dashboard.jsx` (tabbed) + `components/OverviewTab` |
| New form that submits data to MongoDB | `components/RegistrationForm.jsx` → `POST /api/registrations` |
| Retrieval and dynamic display | `GET /api/registrations` → `components/DataTable.jsx` |
| Select, edit and save records | `components/RegistrationsTab.jsx` (edit modal) → `PUT /api/registrations/:id` |
| Validation, success and error handling | express-validator + `middleware/validate.js` + inline field errors + toasts + `middleware/errorHandler.js` |
| **Extra 1 – Charts** | Recharts: line, bar and pie charts in `components/Charts.jsx` |
| **Extra 2 – Search, filtering, sorting, pagination** | `SearchBar`, `FilterBar`, `DataTable` sort headers, `Pagination` + API query params |
| **Extra 3 – Authentication (JWT)** | `POST /api/auth/login`, `middleware/auth.js` (`protect`), `ProtectedRoute`, `AuthContext` |
| **Extra 4 – Dark mode / advanced styling** | CSS variables in `src/theme.css`, toggle in `components/Nav.jsx` |

---

## Prerequisites

* **Node.js 18+** (tested on Node 22)
* **MongoDB running locally** on `mongodb://127.0.0.1:27017`

## Getting started

```bash
# 1. install every dependency (root, backend, frontend)
npm run install-all

# 2. (optional) create the backend .env - a default one ships with the project
copy backend\.env.example backend\.env      # Windows
cp backend/.env.example backend/.env        # macOS / Linux

# 3. load the demo data (12 events, 90 registrations, demo account)
npm run seed

# 4. start backend (port 3001) and frontend (port 5173) together
npm run dev
```

Open **http://localhost:5173** and log in with the demo account:

```
demo@campus.edu / password123
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run install-all` | Installs root, backend and frontend dependencies |
| `npm run dev` | Runs Express (3000) and Vite (5173) together with `concurrently` |
| `npm run seed` | Loads demo data (`npm run seed -- --fresh` wipes and reloads) |
| `npm run lint` | oxlint over the React code |
| `npm run build` | Production build of the frontend |
| `npm run smoke` | Starts the API and asserts every endpoint (29 checks) |
| `npm run e2e` | Starts API + built frontend and drives them in Chromium (22 checks) |

## Project structure

```
WebFrameworkProject\
├── package.json              # root scripts: dev, install-all, seed, lint, build, smoke, e2e
├── README.md
├── backend\
│   ├── server.js             # Express app: middleware, routers, 404 + error handlers, start-up
│   ├── seed.js               # Generates demo events/registrations and the demo account
│   ├── smokeTest.js          # API end-to-end checks (npm run smoke)
│   ├── .env / .env.example   # PORT, MONGO_URI, JWT_SECRET (never commit .env)
│   ├── config\db.js          # Mongoose connection
│   ├── config\options.js     # Categories, departments, ticket types, statuses (single source)
│   ├── models\               # User, Event, Registration schemas + validators
│   ├── middleware\
│   │   ├── auth.js           # protect: verifies the Bearer JWT, sets req.user
│   │   ├── validate.js       # express-validator runner -> 422 with field errors
│   │   └── errorHandler.js   # 404 handler + central JSON error handler
│   ├── routes\
│   │   ├── auth.js           # /api/auth/signup, /login, /me
│   │   ├── events.js         # /api/events CRUD + search/filter/sort/pagination
│   │   ├── registrations.js  # /api/registrations CRUD + capacity checks
│   │   ├── stats.js          # /api/stats/summary aggregations for the dashboard
│   │   └── meta.js           # /api/meta option lists for the forms
│   └── utils\listQuery.js    # sort/pagination/regex helpers
└── frontend\
    ├── vite.config.js        # React plugin + /api proxy (dev and preview)
    ├── scripts\
    │   ├── e2e.mjs            # Playwright browser test (npm run e2e)
    │   └── ensure-rollup.cjs  # postinstall safety net (see note below)
    └── src\
        ├── main.jsx           # mounts React with Router, Auth and Toast providers
        ├── App.jsx            # route table (+ ProtectedRoute guard)
        ├── api.js             # fetch wrapper: base URL, JWT, error normalisation
        ├── theme.css          # light/dark design tokens (CSS variables)
        ├── index.css          # reset + shared UI classes (buttons, forms, tables)
        ├── context\
        │   ├── AuthContext.jsx   # login/signup/logout, session restore
        │   └── ToastContext.jsx  # success/error notifications (replaces alert())
        ├── hooks\              # useDebounce, useMeta, useTheme
        ├── utils\validation.js # client-side rules mirroring the server
        ├── components\          # Nav, Footer, Modal, DataTable, Charts, forms, tabs...
        └── pages\               # Home, Events, Login, Signup, Dashboard, NotFound
```

## API

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | – | Create an account (bcrypt hashed) |
| POST | `/api/auth/login` | – | Receive a JWT |
| GET | `/api/auth/me` | ✔ | Restore the session after a refresh |
| GET | `/api/events` | – | `?search=&category=&sort=&page=&limit=` |
| POST/PUT/DELETE | `/api/events(/:id)` | ✔ | Manage events |
| GET | `/api/registrations` | ✔ | `?search=&department=&event=&status=&sort=&page=` |
| POST/PUT/DELETE | `/api/registrations(/:id)` | ✔ | Create, edit and delete records (capacity checked) |
| GET | `/api/stats/summary` | ✔ | Summary cards, charts, top events, recent activity |
| GET | `/api/meta` | – | Selectable option lists |

## Notes

* **Ports** – API `3000`, frontend `5173` (both `/api` calls are proxied, so no hardcoded URLs).
* **Rollup WASM fallback** – on machines where an "Application Control" policy blocks unsigned native
  binaries, `postinstall` points Rollup at its official WebAssembly build so `npm run build` still
  works. On a normal machine it changes nothing.
