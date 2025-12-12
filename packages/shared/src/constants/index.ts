// Vote options for story points (Fibonacci sequence)
export const VOTE_OPTIONS = [0, 0.5, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89] as const;

// Special vote options
export const SPECIAL_VOTES = {
  QUESTION: '?',
  COFFEE: '☕',
  INFINITE: '∞',
} as const;

// All possible vote values
export type VoteValue = typeof VOTE_OPTIONS[number] | typeof SPECIAL_VOTES[keyof typeof SPECIAL_VOTES];

// Session status
export const SESSION_STATUS = {
  WAITING: 'waiting',
  VOTING: 'voting',
  REVEALED: 'revealed',
} as const;

// Participant roles
export const PARTICIPANT_ROLES = {
  HOST: 'host',
  VOTER: 'voter',
  OBSERVER: 'observer',
} as const;

// Ticket status
export const TICKET_STATUS = {
  PENDING: 'pending',
  VOTING: 'voting',
  COMPLETED: 'completed',
  SKIPPED: 'skipped',
} as const;

// WebSocket event types
export const WS_EVENTS = {
  // Client -> Server
  JOIN_SESSION: 'join_session',
  LEAVE_SESSION: 'leave_session',
  SUBMIT_VOTE: 'submit_vote',
  REVEAL_VOTES: 'reveal_votes',
  RESET_VOTES: 'reset_votes',
  NEXT_TICKET: 'next_ticket',
  SPIN_WHEEL: 'spin_wheel',
  SEND_REACTION: 'send_reaction',

  // Server -> Client
  SESSION_JOINED: 'session_joined',
  SESSION_LEFT: 'session_left',
  PARTICIPANT_JOINED: 'participant_joined',
  PARTICIPANT_LEFT: 'participant_left',
  VOTE_SUBMITTED: 'vote_submitted',
  VOTES_REVEALED: 'votes_revealed',
  VOTES_RESET: 'votes_reset',
  TICKET_CHANGED: 'ticket_changed',
  WHEEL_RESULT: 'wheel_result',
  REACTION_RECEIVED: 'reaction_received',
  SESSION_UPDATED: 'session_updated',
  ERROR: 'error',
} as const;

// Reaction emojis
export const REACTIONS = ['👍', '👎', '👏', '🤔', '😂', '❤️', '🎉', '🔥'] as const;

export type Reaction = typeof REACTIONS[number];
