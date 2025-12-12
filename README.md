# Ankkrida - Planning Poker Web App

A real-time planning poker web application for agile teams to estimate story points collaboratively.

## Features

- Create and join planning poker sessions
- Import Jira tickets for estimation
- Secret voting with reveal functionality
- Spinner wheel to select discussants
- Real-time collaboration with WebSockets
- Participant reactions and presence tracking

## Tech Stack

- **Runtime:** Bun
- **Backend:** Elysia, Prisma, PostgreSQL, Redis, WorkOS (Auth)
- **Frontend:** React 19, Rsbuild, React Router v7, TanStack Query, shadcn/ui, Tailwind CSS v4, Framer Motion
- **Monorepo:** Bun workspaces

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) installed
- Docker and Docker Compose (for local development)

### Local Development Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd ankkrida
   ```

2. **Install dependencies:**
   ```bash
   bun install
   ```

3. **Start Docker services (PostgreSQL & Redis):**
   ```bash
   docker-compose up -d
   ```

4. **Set up environment variables:**
   - Copy `apps/server/.env.example` to `apps/server/.env`
   - Update the values with your WorkOS and Jira credentials

5. **Run database migrations:**
   ```bash
   bun run db:migrate
   ```

6. **Start the development servers:**
   ```bash
   # Start both frontend and backend
   bun run dev

   # Or start them individually:
   bun run dev:web      # Frontend only
   bun run dev:server   # Backend only
   ```

7. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Prisma Studio: `bun run db:studio`

### Available Scripts

- `bun run dev` - Start both frontend and backend
- `bun run dev:web` - Start frontend only
- `bun run dev:server` - Start backend only
- `bun run build` - Build all apps for production
- `bun run db:migrate` - Run database migrations
- `bun run db:push` - Push schema changes to database
- `bun run db:studio` - Open Prisma Studio
- `bun run typecheck` - Type check all packages
- `bun run clean` - Remove all node_modules and build artifacts

### Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Reset database (WARNING: deletes all data)
docker-compose down -v
docker-compose up -d
```

## Project Structure

```
ankkrida/
├── apps/
│   ├── web/              # React frontend
│   └── server/           # Elysia backend
├── packages/
│   └── shared/           # Shared types, constants, schemas
├── docker-compose.yml    # Local development services
└── package.json          # Root workspace configuration
```

## Environment Variables

See `apps/server/.env.example` for required environment variables.

## License

MIT
