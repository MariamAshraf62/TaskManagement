# Flowboard — Full Stack Task Management System

A production-style task and project management platform built with a Node.js/Express/MongoDB backend and a React/TypeScript frontend. Built as a technical assessment project, structured the way a real internal tool would be: layered backend architecture, a typed and validated API, and a componentized, role-aware frontend.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Testing](#testing)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)

---

## Project Overview

Flowboard lets teams organize work into **Projects**, and break each project down into **Tasks** with an owner, an assignee, a due date, a priority, and a status. It supports two roles:

| Role | Capabilities |
|---|---|
| **Admin** | Sees every project and task in the system. Is the only role that can add or remove members from a project. |
| **Member** | Sees only projects they created or were added to. Can fully manage tasks in projects they own. In projects they were just added to (not owner), they can view every task but can only edit/delete tasks assigned to them. |

Core features:
- JWT authentication (register/login/logout), passwords hashed with bcrypt
- Full CRUD on Projects and Tasks, scoped by ownership/membership
- Task filtering by status, priority, and assignee; search; sortable columns; pagination
- A dashboard with live stats (total/completed/pending/overdue tasks, recent activity)
- Client-side validation (React Hook Form + Zod) mirroring server-side validation (express-validator)
- Dark mode, responsive layout, loading skeletons, empty states, toast notifications
- Swagger/OpenAPI docs served directly from the running API

---

## Architecture

### Backend — layered, Express + MongoDB

```
Request → Router → Validator → Controller → Service → Model (Mongoose)
                                     ↑
                          Centralized error handler
```

- **Routes** only wire HTTP verbs + middleware together — no logic.
- **Validators** (express-validator) reject malformed input before it ever reaches a controller.
- **Controllers** are intentionally thin: parse the request, call a service, format the response. They never touch Mongoose directly.
- **Services** hold 100% of the business logic — permission checks, ownership rules, aggregation for dashboard stats, etc. This is what's unit-tested and what you'd point to in an interview when asked "where does X rule live?"
- **`ApiError`** + **`asyncHandler`** + a single **centralized error-handling middleware** mean no controller ever needs its own try/catch — errors are thrown and caught in exactly one place.
- **JWT auth middleware** (`protect`) attaches `{ id, role }` to every authenticated request; **`authorize(...)`** gates routes by role (used specifically on the project-members endpoints, since only Admins may manage membership).

### Frontend — feature-based React

- **TanStack Query** owns all server state (caching, invalidation, background refetch) — there's no Redux/Zustand, because once Query owns server data, the only client state left is "who's logged in" and "light/dark theme," which fit cleanly into two small React Contexts.
- **React Hook Form + Zod** power every form, with the same validation rules mirrored from the backend (e.g. the password policy) so users see errors instantly rather than round-tripping to the server.
- **A small reusable component library** (Button, Input, Select, Modal, DataTable, Pagination, Skeletons, EmptyState, etc.) is shared across every feature, rather than each page reinventing its own inputs/tables/modals.
- **Route guards** (`ProtectedRoute`, `PublicOnlyRoute`) keep unauthenticated users out of the app and authenticated users out of the login/register screens.

---

## Folder Structure

```
flowboard-project/
├── backend/
│   ├── src/
│   │   ├── config/          # env + MongoDB connection
│   │   ├── constants/       # roles, task status/priority enums
│   │   ├── models/          # Mongoose schemas: User, Project, Task, AuditLog
│   │   ├── validators/      # express-validator chains
│   │   ├── middlewares/     # auth, role-based authorize, validate, error handler
│   │   ├── services/        # ALL business logic lives here
│   │   ├── controllers/     # thin HTTP layer
│   │   ├── routes/          # route definitions, mounted under /api/v1
│   │   ├── docs/swagger/    # OpenAPI spec
│   │   ├── seed/            # (scaffolded) DB seed scripts
│   │   ├── tests/           # Jest + Supertest
│   │   ├── app.ts           # Express app: middleware, routes, error handling
│   │   └── server.ts        # entrypoint: connects DB, starts listening
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/              # axios instance + endpoint constants
│   │   ├── components/       # shared UI: ui/, tables/, modals/, layout/, common/
│   │   ├── features/         # auth/, dashboard/, projects/, tasks/ — each with
│   │   │                       its own api/, hooks/, components/, pages/, types/
│   │   ├── layouts/          # DashboardLayout, AuthLayout
│   │   ├── routes/           # router config + route guards
│   │   ├── store/            # AuthContext, ThemeContext
│   │   ├── hooks/             # useDisclosure, useTableQuery
│   │   ├── utils/             # cn, format helpers, permission helpers
│   │   └── types/             # shared domain types
│   └── package.json
│
└── HOW_TO_RUN.md
```

---

## Installation

**Prerequisites:** Node.js 18+, npm, and a MongoDB instance (local install or a free [Atlas](https://www.mongodb.com/cloud/atlas/register) cluster).

```bash
# Backend
cd backend
npm install
cp .env.example .env   # then fill in MONGO_URI / JWT_SECRET (see below)

# Frontend
cd ../frontend
npm install
cp .env.example .env   # points at the backend API URL
```

---

## Environment Variables

**`backend/.env`**

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Port the API listens on | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/task_management` |
| `JWT_SECRET` | Secret used to sign JWTs — use a long random string | — |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Frontend origin, used for CORS | `http://localhost:5173` |

**`frontend/.env`**

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:5000/api/v1` |

⚠️ **Never commit real `.env` files.** Only `.env.example` (with placeholder values) should ever be pushed to GitHub — see the Deployment/GitHub section below.

---

## Running the Project

```bash
# Terminal 1 — backend
cd backend
npm run dev
# → API:      http://localhost:5000/api/v1
# → Swagger:  http://localhost:5000/api-docs
# → Health:   http://localhost:5000/api/v1/health

# Terminal 2 — frontend
cd frontend
npm run dev
# → App: http://localhost:5173
```

First-time use: open the app, **Register** an account (public registration always creates a `member`, by design — see `authService.register`). To test Admin-only features, promote a user's `role` to `"admin"` directly in MongoDB (`mongosh` or Compass), then log out and log back in.

---

## Testing

```bash
cd backend
npm test
```

Uses **Jest + Supertest**. Test suites cover authentication, project CRUD/permissions, and task CRUD/permissions (see `backend/src/tests/`).

---

## API Documentation

Once the backend is running, full interactive Swagger/OpenAPI docs are available at:

```
http://localhost:5000/api-docs
```

All endpoints are namespaced under `/api/v1` (e.g. `/api/v1/auth/login`, `/api/v1/projects`, `/api/v1/tasks`).

---

## Deployment

A minimal path to getting this live:

1. **Database:** Provision a free MongoDB Atlas cluster; whitelist your deployment host's IP (or `0.0.0.0/0` for quick testing).
2. **Backend:** Deploy to any Node host (Render, Railway, Fly.io, an EC2 box, etc.). Set the same environment variables as `.env` in the host's dashboard/secrets manager — never commit them. Run `npm run build && npm start`.
3. **Frontend:** Deploy the static build to Vercel, Netlify, or similar. Set `VITE_API_URL` to your deployed backend's URL. Run `npm run build`, which outputs to `frontend/dist`.
4. **CORS:** Update the backend's `CLIENT_URL` to your deployed frontend's real domain, or requests will be blocked.

---

## Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, express-validator, Helmet, Morgan, CORS, dotenv, Swagger (OpenAPI), Jest, Supertest

**Frontend:** React, Vite, TypeScript, Tailwind CSS, React Router, React Hook Form, Zod, Axios, TanStack Query, Framer Motion, react-hot-toast, lucide-react
