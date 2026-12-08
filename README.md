# Atlas — SaaS Workspace Management Platform

Multi-tenant SaaS platform for organization, project, and task management with role-based access control.

This project demonstrates clean multi-tenant architecture, secure authentication, modular NestJS backend design, and a React frontend.

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | React 18, TypeScript, Vite, React Router        |
| Backend    | NestJS, TypeScript                              |
| Database   | PostgreSQL + Prisma                             |
| Auth       | JWT (Access + Refresh), Argon2id                |
| Validation | class-validator                                 |

---

## What is Implemented

- User registration (creates tenant + owner membership)
- Login / JWT access + refresh token issuance
- Tenant-scoped data access (all queries filtered by `tenantId`)
- Project CRUD (create + list + detail)
- Task create / list / update
- Basic dashboard UI (stats + project list + create project)
- Input validation on all DTOs
- Global validation pipe + CORS

## What is Intentionally Simple / Not Fully Built

- Full RBAC enforcement on every endpoint (role is stored, middleware can be extended)
- Task board UI / drag-and-drop
- Invitations & multi-user membership flows
- File uploads, notifications, billing
- Comprehensive test suite

The current scope is deliberately focused so that architecture decisions remain clear and explainable in interviews.

---

## Project Structure

```
atlas/
├── apps/
│   ├── api/                  # NestJS backend
│   │   └── src/
│   │       ├── modules/
│   │       │   ├── auth/
│   │       │   ├── tenants/
│   │       │   ├── projects/
│   │       │   └── tasks/
│   │       ├── common/
│   │       └── main.ts
│   └── web/                  # React frontend
├── prisma/
│   └── schema.prisma
├── docker-compose.yml
└── README.md
```

---

## Quick Start

### 1. Database

```bash
docker compose up -d
```

### 2. Environment

```bash
cp .env.example .env
# Values already match docker-compose defaults
```

### 3. Backend

```bash
cd apps/api
npm install
npx prisma migrate dev --name init --schema=../../prisma/schema.prisma
npx prisma generate --schema=../../prisma/schema.prisma
npm run start:dev
```

API: `http://localhost:3000`

### 4. Frontend

```bash
cd apps/web
npm install
npm run dev
```

Frontend: `http://localhost:5173`

---

## API Summary

| Method | Endpoint              | Auth | Description                |
|--------|-----------------------|------|----------------------------|
| POST   | /api/v1/auth/register | No   | Register + create tenant   |
| POST   | /api/v1/auth/login    | No   | Login                      |
| POST   | /api/v1/auth/refresh  | No   | Refresh tokens             |
| GET    | /api/v1/tenants/me    | Yes  | Current tenant info        |
| GET    | /api/v1/projects      | Yes  | List projects              |
| POST   | /api/v1/projects      | Yes  | Create project             |
| GET    | /api/v1/projects/:id  | Yes  | Project detail             |
| GET    | /api/v1/tasks         | Yes  | List tasks                 |
| POST   | /api/v1/tasks         | Yes  | Create task                |
| PATCH  | /api/v1/tasks/:id     | Yes  | Update task                |

---

## Architecture Notes (Interview Ready)

- **Multi-tenancy**: Every business entity carries `tenantId`. Queries are always scoped.
- **Auth**: Argon2id for passwords. Short-lived access tokens + longer-lived refresh tokens.
- **Modularity**: Feature modules (auth, tenants, projects, tasks) keep boundaries clear.
- **Validation**: DTOs + global ValidationPipe reject unexpected fields.

---

## License

MIT
