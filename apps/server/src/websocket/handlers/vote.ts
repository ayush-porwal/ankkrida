import type { ServerWebSocket } from 'bun';
import { WS_EVENTS, type WSMessage, type SubmitVoteData } from '@ankkrida/shared';
import { db } from '../../db/index.js';
import { broadcastToSession } from '../handler.js';

export async function handleSubmitVote(ws: ServerWebSocket<any>, message: WSMessage) {
  const data = message.data as SubmitVoteData;

  try {
    // Create or update vote
    const vote = await db.vote.upsert({
      where: {
        ticketId_participantId: {
          ticketId: data.ticketId,
          participantId: data.participantId,
        },
      },
      create: {
        ticketId: data.ticketId,
        participantId: data.participantId,
        value: String(data.value),
      },
      update: {
        value: String(data.value),
      },
      include: {
        participant: {
          include: {
            user: true,
          },
        },
      },
    });

    // Notify all participants (without revealing the vote value yet)
    broadcastToSession(data.sessionId, {
      event: WS_EVENTS.VOTE_SUBMITTED,
      data: {
        ticketId: data.ticketId,
        participantId: data.participantId,
        hasVoted: true,
      },
      timestamp: Date.now(),
    });
  } catch (error) {
    ws.send(JSON.stringify({
      event: WS_EVENTS.ERROR,
      data: { message: error instanceof Error ? error.message : 'Failed to submit vote' },
      timestamp: Date.now(),
    }));
  }
}
