import type { ServerWebSocket } from 'bun';
import { WS_EVENTS, type WSMessage, type SendReactionData } from '@ankkrida/shared';
import { db } from '../../db/index.js';
import { broadcastToSession } from '../handler.js';

export async function handleSendReaction(ws: ServerWebSocket<any>, message: WSMessage) {
  const data = message.data as SendReactionData;

  try {
    // Get participant details
    const participant = await db.participant.findUnique({
      where: { id: data.participantId },
      include: {
        user: true,
      },
    });

    if (!participant) {
      throw new Error('Participant not found');
    }

    // Broadcast reaction to all participants
    broadcastToSession(data.sessionId, {
      event: WS_EVENTS.REACTION_RECEIVED,
      data: {
        participantId: data.participantId,
        participant,
        reaction: data.reaction,
      },
      timestamp: Date.now(),
    });
  } catch (error) {
    ws.send(JSON.stringify({
      event: WS_EVENTS.ERROR,
      data: { message: error instanceof Error ? error.message : 'Failed to send reaction' },
      timestamp: Date.now(),
    }));
  }
}
