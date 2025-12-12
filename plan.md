# Planning Poker – Short Plan

## What we're building

A real-time planning-poker web app where a host creates a session, teammates join via link, import or add Jira tickets, vote secretly, reveal to see averages, and spin a wheel to pick a discussant. Must stay deployment-agnostic so the frontend can live on Netlify while the backend can run anywhere with WebSockets.

## Tech stack (chosen for simplicity + speed)

- Runtime: **Bun** (fast installs/builds, native WebSocket)
- Backend: **Elysia** on Bun, REST + native WebSocket; **Prisma ORM**; **PostgreSQL**; **Redis** for pub/sub & presence; **WorkOS** auth; Jira OAuth kept server-side
- Frontend: **React 19** + **Rsbuild**; **React Router v7**; **Tanstack Query**; **shadcn/ui** over **Tailwind v4** with a **tweakcn**-generated custom theme; **Framer Motion** for reveal/wheel animations
- Monorepo: **Bun workspaces** (optionally with Turborepo for caching) so apps (`web`, `server`) and `packages/shared` share types/constants
- Deployment: Frontend on **Netlify** (static); backend on **Railway/Fly/Render** (any host supporting Bun + persistent WebSockets); DNS uses api./ws. subdomains

## Build milestones

1. Workspace & shared types: set up Bun workspaces (+ Turbo if desired), create shared package for types/constants/schemas.
2. Backend foundation: Prisma schema/migrations, auth (WorkOS), session/ticket REST, Jira proxy, WebSocket rooms for voting/presence, Redis pub/sub.
3. Frontend foundation: Rsbuild + routing, auth flow, shadcn/ui setup, tweakcn theme applied, session/dashboard shells.
4. Real-time UX: SessionProvider + WS client, voting UI with hidden cards → reveal/average, wheel spinner, participant presence, ticket queue/import, reactions.
5. Polish & deploy: loading/error states, CI, Dockerfile, Netlify + backend host configs, env docs.
