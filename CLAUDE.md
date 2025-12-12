# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Ankkrida is a real-time planning poker web application. Users can create sessions, join via links, import Jira tickets, vote secretly on story points, reveal results to see averages, and use a spinner wheel to select a discussant. The app is designed to be deployment-agnostic with the frontend deployable to Netlify and the backend to any host supporting Bun and persistent WebSockets.

## Tech Stack

**Runtime & Build:**
- **Bun** - JavaScript runtime and package manager (fast installs/builds, native WebSocket support)
- **Rsbuild** - Frontend build tool for React

**Backend:**
- **Elysia** - Web framework on Bun for REST API and native WebSockets
- **Prisma** - ORM for database operations
- **PostgreSQL** - Primary database
- **Redis** - Pub/sub and session presence management
- **WorkOS** - Authentication provider
- Jira OAuth (kept server-side for security)

**Frontend:**
- **React 19** - UI framework
- **React Router v7** - Client-side routing
- **TanStack Query** - Data fetching and caching
- **shadcn/ui** - Component library
- **Tailwind CSS v4** - Styling (with tweakcn-generated custom theme)
- **Framer Motion** - Animations for reveal and wheel effects

**Monorepo:**
- **Bun workspaces** - Monorepo structure for shared code
- Optional: **Turborepo** - For build caching

**Deployment:**
- Frontend: Netlify (static hosting)
- Backend: Railway/Fly/Render or any host supporting Bun + persistent WebSockets
- DNS: Uses api. and ws. subdomains for API and WebSocket endpoints

## Repository Structure (Planned)

```
ankkrida/
├── apps/
│   ├── web/              # React frontend (Rsbuild)
│   └── server/           # Elysia backend
├── packages/
│   └── shared/           # Shared types, constants, schemas
├── bunfig.toml           # Bun workspace configuration
├── package.json          # Root workspace package
└── turbo.json            # Turborepo config (optional)
```

## Development Setup

When the monorepo is established:

**Install dependencies:**
```bash
bun install
```

**Development commands (to be added as they're implemented):**
- Frontend: `bun run -C apps/web dev`
- Backend: `bun run -C apps/server dev`
- Both: `bun run dev` (if root package.json workspace script is configured)

**Database:**
- Prisma migrations: `bun run -C apps/server db:migrate`
- Prisma studio: `bun run -C apps/server db:studio`

**Build for production:**
```bash
bun run build
```

## Architecture Highlights

### Shared Types Package

The `packages/shared` directory contains:
- TypeScript types for sessions, tickets, voting data
- Constants (vote options, feature flags)
- Zod schemas for validation (shared between frontend and backend)

This ensures type safety across the monorepo.

### Backend Architecture

**REST API endpoints:**
- Session management (create, join, get status)
- Ticket operations (add, import from Jira)
- User/participant management

**WebSocket rooms:**
- Real-time voting state
- Participant presence tracking
- Vote reveals and averages

**Redis integration:**
- Pub/sub for cross-instance session events
- Presence management (who's in the session)

**Jira Integration:**
- OAuth flow handled server-side
- Ticket fetching and filtering
- Proxy requests to Jira API

### Frontend Architecture

**SessionProvider:**
- Manages WebSocket connection to backend
- Broadcasts voting state, reveals, and presence updates
- Integrates with TanStack Query for REST calls

**Key Features:**
- Auth flow via WorkOS
- Session dashboard with ticket queue
- Hidden voting cards that reveal on cue
- Wheel spinner for selecting discussants
- Reaction UI for participant feedback

## Development Workflow Notes

1. **Type Safety First**: Use shared types from `packages/shared` for all API contracts
2. **WebSocket vs REST**: REST for mutations/state creation, WebSockets for real-time updates
3. **Authentication**: WorkOS handles identity; backend validates tokens
4. **Jira Integration**: Always keep OAuth credentials server-side (never send to frontend)
5. **Animations**: Framer Motion for vote reveals and wheel; keep animations 500-800ms for smoothness
6. **Error Handling**: Return consistent error shapes from Elysia to frontend; TanStack Query handles retries
7. **Environment Variables**: Use `.env.local` (frontend) and `.env` (backend); never commit sensitive values

## Build Milestones

The project follows these phases:
1. Workspace & shared types setup
2. Backend foundation (database, auth, REST APIs, WebSockets, Redis)
3. Frontend foundation (routing, auth, component library, theme)
4. Real-time UX (voting flow, reveal animations, presence, wheel spinner)
5. Polish & deployment (loading states, CI/CD, Docker, deployment configs)
