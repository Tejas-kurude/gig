# GigConnect — Full-Stack Gig Marketplace

Next.js frontend + Express/MongoDB REST API backend.

## Prerequisites

- Node.js 18+
- MongoDB running locally (or MongoDB Atlas URI in `server/.env`)

## Quick Start

### 1. Install dependencies

```bash
npm install
cd server && npm install && cd ..
```

### 2. Configure environment

```bash
# Backend (copy and edit if needed)
cp server/.env.example server/.env

# Frontend
cp .env.local.example .env.local
```

### 3. Seed the database

```bash
npm run seed
```

### 4. Run frontend + backend together

```bash
npm run dev:all
```

- Frontend: http://localhost:3000
- API: http://localhost:5000/api

## Test Accounts (after seeding)

| Role       | Email                     | Password     |
|------------|---------------------------|--------------|
| Job Seeker | seeker@gigconnect.com     | password123  |
| Job Giver  | employer@gigconnect.com   | password123  |
| Admin      | admin@gigconnect.com      | admin123     |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user (JWT) |
| PUT | `/api/auth/role` | Set role after signup |
| GET | `/api/jobs` | List jobs |
| POST | `/api/jobs` | Create job (job-giver) |
| GET | `/api/jobs/my-jobs` | Posted jobs |
| POST | `/api/applications/jobs/:jobId` | Apply to job |
| GET | `/api/applications/my` | Seeker applications |
| GET | `/api/applications/received` | Giver applications |
| GET | `/api/messages/conversations` | Conversations |
| GET | `/api/categories` | Job categories |
| GET | `/api/admin/stats` | Admin dashboard stats |

## Project Structure

```
├── app/                 # Next.js pages
├── components/          # React components
├── lib/                 # API client & utilities
└── server/              # Express backend
    └── src/
        ├── config/
        ├── controllers/
        ├── middleware/
        ├── models/
        ├── routes/
        └── utils/
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Frontend only |
| `npm run dev:server` | Backend only |
| `npm run dev:all` | Both concurrently |
| `npm run seed` | Seed MongoDB sample data |
