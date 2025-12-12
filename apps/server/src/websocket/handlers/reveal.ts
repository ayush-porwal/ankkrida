import type { ServerWebSocket } from 'bun';
import { WS_EVENTS, type WSMessage, type RevealVotesData, type VotingStats } from '@ankkrida/shared';
import { db } from '../../db/index.js';
import { broadcastToSession } from '../handler.js';

export async function handleRevealVotes(ws: ServerWebSocket<any>, message: WSMessage) {
  const data = message.data as RevealVotesData;

  try {
    // Get all votes for this ticket
    const votes = await db.vote.findMany({
      where: { ticketId: data.ticketId },
      include: {
        participant: {
          include: {
            user: true,
          },
        },
      },
    });

    // Calculate statistics
    const numericVotes = votes
      .map(v => parseFloat(v.value))
      .filter(v => !isNaN(v));

    const stats: VotingStats | null = numericVotes.length > 0 ? {
      totalVotes: votes.length,
      average: numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length,
      median: calculateMedian(numericVotes),
      mode: calculateMode(numericVotes),
      min: Math.min(...numericVotes),
      max: Math.max(...numericVotes),
      consensus: new Set(numericVotes).size === 1,
      votes: votes.map(v => ({
        value: v.value,
        count: votes.filter(vote => vote.value === v.value).length,
        percentage: (votes.filter(vote => vote.value === v.value).length / votes.length) * 100,
      })),
    } : null;

    // Update session and ticket status
    await db.session.update({
      where: { id: data.sessionId },
      data: { status: 'revealed' },
    });

    await db.ticket.update({
      where: { id: data.ticketId },
      data: { status: 'completed' },
    });

    // Broadcast reveal to all participants
    broadcastToSession(data.sessionId, {
      event: WS_EVENTS.VOTES_REVEALED,
      data: {
        ticketId: data.ticketId,
        votes,
        stats,
      },
      timestamp: Date.now(),
    });
  } catch (error) {
    ws.send(JSON.stringify({
      event: WS_EVENTS.ERROR,
      data: { message: error instanceof Error ? error.message : 'Failed to reveal votes' },
      timestamp: Date.now(),
    }));
  }
}

function calculateMedian(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function calculateMode(values: number[]): number[] {
  const frequency = new Map<number, number>();
  values.forEach(v => frequency.set(v, (frequency.get(v) || 0) + 1));

  const maxFreq = Math.max(...frequency.values());
  return Array.from(frequency.entries())
    .filter(([_, freq]) => freq === maxFreq)
    .map(([value]) => value);
}
