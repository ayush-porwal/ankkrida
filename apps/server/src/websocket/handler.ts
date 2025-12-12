import type { ServerWebSocket } from 'bun';
import { WS_EVENTS, type WSMessage } from '@ankkrida/shared';
import { handleJoinSession } from './handlers/join.js';
import { handleLeaveSession } from './handlers/leave.js';
import { handleSubmitVote } from './handlers/vote.js';
import { handleRevealVotes } from './handlers/reveal.js';
import { handleResetVotes } from './handlers/reset.js';
import { handleNextTicket } from './handlers/ticket.js';
import { handleSpinWheel } from './handlers/wheel.js';
import { handleSendReaction } from './handlers/reaction.js';

// Store active connections by session
export const sessionConnections = new Map<string, Set<ServerWebSocket<any>>>();

export const websocketHandler = {
  open(ws: ServerWebSocket<any>) {
    console.log('WebSocket connection opened');
  },

  async message(ws: ServerWebSocket<any>, message: string | Buffer) {
    try {
      const data = JSON.parse(message.toString()) as WSMessage;

      console.log('Received WebSocket message:', data.event);

      switch (data.event) {
        case WS_EVENTS.JOIN_SESSION:
          await handleJoinSession(ws, data);
          break;

        case WS_EVENTS.LEAVE_SESSION:
          await handleLeaveSession(ws, data);
          break;

        case WS_EVENTS.SUBMIT_VOTE:
          await handleSubmitVote(ws, data);
          break;

        case WS_EVENTS.REVEAL_VOTES:
          await handleRevealVotes(ws, data);
          break;

        case WS_EVENTS.RESET_VOTES:
          await handleResetVotes(ws, data);
          break;

        case WS_EVENTS.NEXT_TICKET:
          await handleNextTicket(ws, data);
          break;

        case WS_EVENTS.SPIN_WHEEL:
          await handleSpinWheel(ws, data);
          break;

        case WS_EVENTS.SEND_REACTION:
          await handleSendReaction(ws, data);
          break;

        default:
          ws.send(JSON.stringify({
            event: WS_EVENTS.ERROR,
            data: { message: 'Unknown event type' },
            timestamp: Date.now(),
          }));
      }
    } catch (error) {
      console.error('WebSocket error:', error);
      ws.send(JSON.stringify({
        event: WS_EVENTS.ERROR,
        data: { message: error instanceof Error ? error.message : 'Unknown error' },
        timestamp: Date.now(),
      }));
    }
  },

  close(ws: ServerWebSocket<any>) {
    console.log('WebSocket connection closed');

    // Clean up session connections
    for (const [sessionId, connections] of sessionConnections.entries()) {
      connections.delete(ws);
      if (connections.size === 0) {
        sessionConnections.delete(sessionId);
      }
    }
  },

  error(ws: ServerWebSocket<any>, error: Error) {
    console.error('WebSocket error:', error);
  },
};

// Helper to broadcast to all connections in a session
export function broadcastToSession(sessionId: string, message: WSMessage) {
  const connections = sessionConnections.get(sessionId);
  if (!connections) return;

  const messageStr = JSON.stringify(message);
  for (const conn of connections) {
    conn.send(messageStr);
  }
}
