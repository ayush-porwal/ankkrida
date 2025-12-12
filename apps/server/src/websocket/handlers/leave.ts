import type { ServerWebSocket } from 'bun';
import { WS_EVENTS, type WSMessage } from '@ankkrida/shared';
import { db } from '../../db/index.js';
import { setParticipantOffline } from '../../redis/index.js';
import { sessionConnections, broadcastToSession } from '../handler.js';

export async function handleLeaveSession(ws: ServerWebSocket<any>, message: WSMessage) {
  const sessionId = (ws.data as any).sessionId;
  const participantId = (ws.data as any).participantId;

  if (!sessionId || !participantId) {
    return;
  }

  try {
    // Update participant offline status
    await db.participant.update({
      where: { id: participantId },
      data: { isOnline: false },
    });

    // Set offline in Redis
    await setParticipantOffline(sessionId, participantId);

    // Remove connection from session
    const connections = sessionConnections.get(sessionId);
    if (connections) {
      connections.delete(ws);
      if (connections.size === 0) {
        sessionConnections.delete(sessionId);
      }
    }

    // Get participant details for broadcast
    const participant = await db.participant.findUnique({
      where: { id: participantId },
      include: { user: true },
    });

    // Notify other participants
    if (participant) {
      broadcastToSession(sessionId, {
        event: WS_EVENTS.PARTICIPANT_LEFT,
        data: { participant },
        timestamp: Date.now(),
      });
    }

    // Send confirmation
    ws.send(JSON.stringify({
      event: WS_EVENTS.SESSION_LEFT,
      data: { success: true },
      timestamp: Date.now(),
    }));
  } catch (error) {
    ws.send(JSON.stringify({
      event: WS_EVENTS.ERROR,
      data: { message: error instanceof Error ? error.message : 'Failed to leave session' },
      timestamp: Date.now(),
    }));
  }
}
