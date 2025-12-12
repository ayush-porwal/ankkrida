import { Elysia, t } from 'elysia';
import { db } from '../db/index.js';
import { schemas } from '@ankkrida/shared';

export const sessionRoutes = new Elysia({ prefix: '/sessions' })
  .post('/', async ({ body }) => {
    const validated = schemas.createSession.parse(body);

    const session = await db.session.create({
      data: {
        name: validated.name,
        hostId: validated.hostId,
        status: 'waiting',
      },
      include: {
        host: true,
        participants: {
          include: {
            user: true,
          },
        },
        tickets: {
          orderBy: { order: 'asc' },
        },
      },
    });

    // Auto-join the host as a participant
    await db.participant.create({
      data: {
        sessionId: session.id,
        userId: validated.hostId,
        role: 'host',
      },
    });

    return {
      success: true,
      data: session,
    };
  })
  .get('/:id', async ({ params }) => {
    const session = await db.session.findUnique({
      where: { id: params.id },
      include: {
        host: true,
        participants: {
          include: {
            user: true,
          },
        },
        tickets: {
          orderBy: { order: 'asc' },
          include: {
            votes: {
              include: {
                participant: {
                  include: {
                    user: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!session) {
      throw new Error('Session not found');
    }

    return {
      success: true,
      data: session,
    };
  })
  .patch('/:id', async ({ params, body }) => {
    const validated = schemas.updateSession.parse(body);

    const session = await db.session.update({
      where: { id: params.id },
      data: validated,
      include: {
        host: true,
        participants: {
          include: {
            user: true,
          },
        },
        tickets: {
          orderBy: { order: 'asc' },
        },
      },
    });

    return {
      success: true,
      data: session,
    };
  })
  .delete('/:id', async ({ params }) => {
    await db.session.delete({
      where: { id: params.id },
    });

    return {
      success: true,
      message: 'Session deleted successfully',
    };
  })
  .post('/:id/join', async ({ params, body }) => {
    const validated = schemas.joinSession.parse({
      ...body,
      sessionId: params.id,
    });

    const participant = await db.participant.create({
      data: {
        sessionId: validated.sessionId,
        userId: validated.userId,
        role: validated.role,
      },
      include: {
        user: true,
        session: true,
      },
    });

    return {
      success: true,
      data: participant,
    };
  })
  .post('/:id/leave', async ({ params, body }) => {
    const { userId } = body as { userId: string };

    await db.participant.delete({
      where: {
        sessionId_userId: {
          sessionId: params.id,
          userId,
        },
      },
    });

    return {
      success: true,
      message: 'Left session successfully',
    };
  });
