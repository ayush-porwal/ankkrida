import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { staticPlugin } from '@elysiajs/static';
import { config } from './config/index.js';
import { sessionRoutes } from './routes/sessions.js';
import { ticketRoutes } from './routes/tickets.js';
import { userRoutes } from './routes/users.js';
import { authRoutes } from './routes/auth.js';
import { websocketHandler } from './websocket/handler.js';

const app = new Elysia()
  .use(
    cors({
      origin: config.allowedOrigins,
      credentials: true,
    })
  )
  .use(staticPlugin())
  .get('/', () => ({
    name: 'Ankkrida API',
    version: '0.1.0',
    status: 'running',
  }))
  .get('/health', () => ({ status: 'ok', timestamp: new Date().toISOString() }))
  // REST API routes
  .group('/api', (app) =>
    app
      .use(authRoutes)
      .use(sessionRoutes)
      .use(ticketRoutes)
      .use(userRoutes)
  )
  // WebSocket endpoint
  .ws('/ws', websocketHandler)
  .listen(config.port);

console.log(
  `🦊 Elysia server is running at http://${app.server?.hostname}:${app.server?.port}`
);

export type App = typeof app;
