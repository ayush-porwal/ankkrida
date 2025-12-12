import type { ServerWebSocket } from 'bun';
import { WS_EVENTS, type WSMessage, type NextTicketData } from '@ankkrida/shared';
import { db } from '../../db/index.js';
import { broadcastToSession } from '../handler.js';

export async function handleNextTicket(ws: ServerWebSocket<any>, message: WSMessage) {
  const data = message.data as NextTicketData;

  try {
    // Get the current ticket
    const currentTicket = await db.ticket.findUnique({
      where: { id: data.ticketId },
    });

    if (!currentTicket) {
      throw new Error('Current ticket not found');
    }

    // Find the next ticket
    const nextTicket = await db.ticket.findFirst({
      where: {
        sessionId: data.sessionId,
        order: { gt: currentTicket.order },
        status: 'pending',
      },
      orderBy: { order: 'asc' },
    });

    // Update session with next ticket
    await db.session.update({
      where: { id: data.sessionId },
      data: {
        currentTicketId: nextTicket?.id || null,
        status: nextTicket ? 'voting' : 'waiting',
      },
    });

    if (nextTicket) {
      // Update next ticket status
      await db.ticket.update({
        where: { id: nextTicket.id },
        data: { status: 'voting' },
      });
    }

    // Broadcast ticket change to all participants
    broadcastToSession(data.sessionId, {
      event: WS_EVENTS.TICKET_CHANGED,
      data: {
        currentTicketId: nextTicket?.id || null,
        ticket: nextTicket,
      },
      timestamp: Date.now(),
    });
  } catch (error) {
    ws.send(JSON.stringify({
      event: WS_EVENTS.ERROR,
      data: { message: error instanceof Error ? error.message : 'Failed to change ticket' },
      timestamp: Date.now(),
    }));
  }
}
