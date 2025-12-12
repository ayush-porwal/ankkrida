import type { ServerWebSocket } from 'bun';
import { WS_EVENTS, type WSMessage, type ResetVotesData } from '@ankkrida/shared';
import { db } from '../../db/index.js';
import { broadcastToSession } from '../handler.js';

export async function handleResetVotes(ws: ServerWebSocket<any>, message: WSMessage) {
  const data = message.data as ResetVotesData;

  try {
    // Delete all votes for this ticket
    await db.vote.deleteMany({
      where: { ticketId: data.ticketId },
    });

    // Update session status back to voting
    await db.session.update({
      where: { id: data.sessionId },
      data: { status: 'voting' },
    });

    // Update ticket status back to voting
    await db.ticket.update({
      where: { id: data.ticketId },
      data: { status: 'voting', finalEstimate: null },
    });

    // Broadcast reset to all participants
    broadcastToSession(data.sessionId, {
      event: WS_EVENTS.VOTES_RESET,
      data: { ticketId: data.ticketId },
      timestamp: Date.now(),
    });
  } catch (error) {
    ws.send(JSON.stringify({
      event: WS_EVENTS.ERROR,
      data: { message: error instanceof Error ? error.message : 'Failed to reset votes' },
      timestamp: Date.now(),
    }));
  }
}
