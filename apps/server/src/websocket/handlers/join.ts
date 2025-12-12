import type { ServerWebSocket } from 'bun';
import { WS_EVENTS, type WSMessage, type JoinSessionData } from '@ankkrida/shared';
import { db } from '../../db/index.js';
import { setParticipantOnline } from '../../redis/index.js';
import { sessionConnections, broadcastToSession } from '../handler.js';

export async function handleJoinSession(ws: ServerWebSocket<any>, message: WSMessage) {
  const data = message.data as JoinSessionData;

  try {
    // Update participant online status
    const participant = await db.participant.findFirst({
      where: {
        sessionId: data.sessionId,
        userId: data.userId,
      },
      include: {
        user: true,
      },
    });

    if (!participant) {
      throw new Error('Participant not found');
    }

    await db.participant.update({
      where: { id: participant.id },
      data: { isOnline: true },
    });

    // Set online in Redis
    await setParticipantOnline(data.sessionId, participant.id);

    // Add connection to session
    if (!sessionConnections.has(data.sessionId)) {
      sessionConnections.set(data.sessionId, new Set());
    }
    sessionConnections.get(data.sessionId)!.add(ws);

    // Store session ID and participant ID on the websocket
    (ws.data as any).sessionId = data.sessionId;
    (ws.data as any).participantId = participant.id;

    // Send confirmation to the joining participant
    ws.send(JSON.stringify({
      event: WS_EVENTS.SESSION_JOINED,
      data: { participant },
      timestamp: Date.now(),
    }));

    // Notify other participants
    broadcastToSession(data.sessionId, {
      event: WS_EVENTS.PARTICIPANT_JOINED,
      data: { participant },
      timestamp: Date.now(),
    });
  } catch (error) {
    ws.send(JSON.stringify({
      event: WS_EVENTS.ERROR,
      data: { message: error instanceof Error ? error.message : 'Failed to join session' },
      timestamp: Date.now(),
    }));
  }
}
