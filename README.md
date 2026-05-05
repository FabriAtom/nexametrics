# NexaMetrics — SaaS Analytics Dashboard

[![CI/CD](https://github.com/yourusername/nexametrics/actions/workflows/ci.yml/badge.svg)](https://github.com/yourusername/nexametrics/actions)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Laravel](https://img.shields.io/badge/Laravel-12.x-FF2D20?logo=laravel)](https://laravel.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> Production-ready SaaS Analytics Dashboard — full-stack portfolio project showcasing enterprise-level architecture, real-time data, and modern development practices.

## Preview

```
┌─────────────────────────────────────────────────────┐
│  NexaMetrics                            ⚡ Live      │
├──────────┬──────────────────────────────────────────┤
│          │  Total Revenue    Active Users            │
│ Dashboard│  $142,580  +8.3%  12,405  +14.2%         │
│ Analytics│                                           │
│ Reports  │  ──── Revenue Over Time (30d) ─────────  │
│ Users    │  ╭─────────────────────────────────────╮ │
│ Settings │  │    /\   /\/\     /\/\              │ │
│          │  │   /  \ /    \   /    \  /\         │ │
│          │  │  /    V      \_/      \/  \______  │ │
│          │  ╰─────────────────────────────────────╯ │
└──────────┴──────────────────────────────────────────┘
```

## Features

- **Real-time Dashboard** — Live event feed via WebSocket (Laravel Echo + Pusher)
- **Advanced Analytics** — Multi-tab views with time-series, breakdown, and period comparison
- **Report Generation** — Async PDF/CSV reports via Laravel Queues with status polling
- **Role-based Access** — Granular permissions (super_admin / admin / manager / viewer)
- **Dark Mode** — Full Tailwind dark mode with system preference detection
- **Responsive Design** — Mobile-first layout with collapsible sidebar drawer
- **Production Auth** — Laravel Sanctum with CSRF, token refresh, and rate limiting
- **Type-safe** — 100% TypeScript strict mode, zero `any` casts
- **Optimized** — Lazy routes, React Query caching, Redis cache, DB indexes

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + TypeScript 5 | UI framework |
| Build | Vite 5 | Bundler + HMR |
| Styling | Tailwind CSS 3 | Utility-first CSS with design system |
| State | Zustand + TanStack Query | Client & server state |
| Charts | Recharts | Data visualization |
| Forms | React Hook Form + Zod | Validation |
| Backend | Laravel 12 | REST API |
| Auth | Laravel Sanctum | SPA authentication |
| Database | MySQL 8 + Redis | Persistence & cache |
| Real-time | Laravel Echo + Pusher | WebSocket events |
| Roles | Spatie Permission | RBAC |
| CI/CD | GitHub Actions | Automated pipeline |

## Architecture

```
Browser (React SPA)
    │
    ├── React Router v6 (lazy routes)
    ├── TanStack Query (server state cache)
    ├── Zustand (auth + ui + filters stores)
    └── Laravel Echo + Pusher (WebSocket)
         │
         ▼
    Laravel API (/api/v1/*)
         │
    ┌────┴────────────────────┐
    │                         │
   MySQL 8              Redis Cache
   (metrics, users,     (query cache,
    reports, events)     sessions, queues)
         │
    Laravel Queue Worker
    (GenerateReport job)
         │
    Storage (reports, avatars)
```

## Getting Started

### Prerequisites

- Node.js 20+
- PHP 8.2+
- Composer 2+
- MySQL 8.0+
- Redis 7+

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your values

# Start development server (port 3000)
npm run dev

# Build for production
npm run build

# Type check
npm run type-check

# Lint
npm run lint
```

### Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Configure environment
cp .env.example .env
php artisan key:generate

# Configure your .env:
# DB_DATABASE=nexametrics
# DB_USERNAME=root
# DB_PASSWORD=yourpassword
# REDIS_HOST=127.0.0.1

# Run migrations
php artisan migrate

# Seed database (10k+ metric records)
php artisan db:seed

# Start development server
php artisan serve --port=8000

# Start queue worker (separate terminal)
php artisan queue:work --queue=default --tries=3
```

### Environment Variables

#### Frontend (`frontend/.env.local`)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Laravel backend URL | `http://localhost:8000` |
| `VITE_PUSHER_APP_KEY` | Pusher app key | — |
| `VITE_PUSHER_APP_CLUSTER` | Pusher cluster | `eu` |
| `VITE_PUSHER_HOST` | WebSocket host | `localhost` |
| `VITE_PUSHER_PORT` | WebSocket port | `6001` |

#### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `DB_DATABASE` | MySQL database name |
| `DB_USERNAME` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `REDIS_HOST` | Redis host |
| `PUSHER_APP_KEY` | Pusher app key |
| `PUSHER_APP_SECRET` | Pusher app secret |
| `SANCTUM_STATEFUL_DOMAINS` | Frontend domain (e.g., `localhost:3000`) |

### Demo Credentials

After seeding, use these accounts:

| Email | Password | Role |
|-------|----------|------|
| admin@nexametrics.io | password | super_admin |
| manager@nexametrics.io | password | manager |
| viewer@nexametrics.io | password | viewer |

## API Documentation

All endpoints prefixed with `/api/v1/`. Full collection available at `/docs/postman.json`.

### Auth Endpoints

```
POST /api/v1/auth/login          # Login → token + user
POST /api/v1/auth/logout         # Revoke token
GET  /api/v1/auth/me             # Current user
POST /api/v1/auth/refresh        # Refresh token
POST /api/v1/auth/forgot-password
POST /api/v1/auth/reset-password
```

### Dashboard

```
GET /api/v1/dashboard/overview   # KPI cards
GET /api/v1/dashboard/revenue    # Revenue time-series
GET /api/v1/dashboard/users      # User breakdown
GET /api/v1/dashboard/events     # Live events feed
```

### Analytics

```
GET /api/v1/analytics/metrics    # Time-series by category
GET /api/v1/analytics/comparison # Period comparison
GET /api/v1/analytics/breakdown  # Aggregated breakdown
GET /api/v1/analytics/raw        # Raw paginated data
```

## Roles & Permissions

| Feature | super_admin | admin | manager | viewer |
|---------|:-----------:|:-----:|:-------:|:------:|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Analytics | ✅ | ✅ | ✅ | ✅ |
| Export Reports | ✅ | ✅ | ✅ | ❌ |
| Manage Users | ✅ | ✅ | ❌ | ❌ |
| Settings | ✅ | ✅ | ✅ | ✅ |

## Roadmap

- [ ] Multi-tenant support (workspace isolation)
- [ ] Custom dashboard widget builder (drag & drop)
- [ ] Email alerts on threshold breach
- [ ] API key management for third-party integrations
- [ ] Audit log for all admin actions
- [ ] Grafana-style annotation system
- [ ] Mobile app (React Native)

## License

MIT — see [LICENSE](LICENSE) for details.
