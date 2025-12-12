import type { ServerWebSocket } from 'bun';
import { WS_EVENTS, type WSMessage, type SpinWheelData } from '@ankkrida/shared';
import { db } from '../../db/index.js';
import { broadcastToSession } from '../handler.js';

export async function handleSpinWheel(ws: ServerWebSocket<any>, message: WSMessage) {
  const data = message.data as SpinWheelData;

  try {
    if (!data.participantIds || data.participantIds.length === 0) {
      throw new Error('No participants to select from');
    }

    // Randomly select a participant
    const randomIndex = Math.floor(Math.random() * data.participantIds.length);
    const selectedParticipantId = data.participantIds[randomIndex];

    // Get participant details
    const participant = await db.participant.findUnique({
      where: { id: selectedParticipantId },
      include: {
        user: true,
      },
    });

    if (!participant) {
      throw new Error('Selected participant not found');
    }

    // Broadcast wheel result to all participants
    broadcastToSession(data.sessionId, {
      event: WS_EVENTS.WHEEL_RESULT,
      data: {
        selectedParticipantId,
        participant,
      },
      timestamp: Date.now(),
    });
  } catch (error) {
    ws.send(JSON.stringify({
      event: WS_EVENTS.ERROR,
      data: { message: error instanceof Error ? error.message : 'Failed to spin wheel' },
      timestamp: Date.now(),
    }));
  }
}
