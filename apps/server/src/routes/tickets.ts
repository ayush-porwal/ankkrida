import { Elysia } from 'elysia';
import { db } from '../db/index.js';
import { schemas } from '@ankkrida/shared';

export const ticketRoutes = new Elysia({ prefix: '/tickets' })
  .post('/', async ({ body }) => {
    const validated = schemas.createTicket.parse(body);

    // Get the current max order for this session
    const maxOrder = await db.ticket.findFirst({
      where: { sessionId: validated.sessionId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const ticket = await db.ticket.create({
      data: {
        ...validated,
        order: (maxOrder?.order ?? -1) + 1,
      },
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
    });

    return {
      success: true,
      data: ticket,
    };
  })
  .get('/:id', async ({ params }) => {
    const ticket = await db.ticket.findUnique({
      where: { id: params.id },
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
    });

    if (!ticket) {
      throw new Error('Ticket not found');
    }

    return {
      success: true,
      data: ticket,
    };
  })
  .patch('/:id', async ({ params, body }) => {
    const validated = schemas.updateTicket.parse(body);

    const ticket = await db.ticket.update({
      where: { id: params.id },
      data: validated,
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
    });

    return {
      success: true,
      data: ticket,
    };
  })
  .delete('/:id', async ({ params }) => {
    await db.ticket.delete({
      where: { id: params.id },
    });

    return {
      success: true,
      message: 'Ticket deleted successfully',
    };
  })
  .post('/import-jira', async ({ body }) => {
    const validated = schemas.importJiraTickets.parse(body);

    // TODO: Implement Jira integration
    // For now, return empty array
    return {
      success: true,
      data: [],
      message: 'Jira integration not yet implemented',
    };
  });
