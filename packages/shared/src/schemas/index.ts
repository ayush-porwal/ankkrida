import { z } from 'zod';
import { VOTE_OPTIONS, SPECIAL_VOTES, SESSION_STATUS, PARTICIPANT_ROLES, TICKET_STATUS, REACTIONS } from '../constants/index.js';

// Vote schemas
export const voteValueSchema = z.union([
  z.enum([...VOTE_OPTIONS.map(String) as [string, ...string[]]]),
  z.enum(Object.values(SPECIAL_VOTES) as [string, ...string[]]),
]);

// User schemas
export const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  avatarUrl: z.string().url().optional(),
});

export const updateUserSchema = createUserSchema.partial();

// Session schemas
export const createSessionSchema = z.object({
  name: z.string().min(1).max(200),
  hostId: z.string().uuid(),
});

export const updateSessionSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  status: z.enum(Object.values(SESSION_STATUS) as [string, ...string[]]).optional(),
  currentTicketId: z.string().uuid().optional().nullable(),
});

export const joinSessionSchema = z.object({
  sessionId: z.string().uuid(),
  userId: z.string().uuid(),
  role: z.enum(Object.values(PARTICIPANT_ROLES) as [string, ...string[]]).optional().default('voter'),
});

// Ticket schemas
export const createTicketSchema = z.object({
  sessionId: z.string().uuid(),
  title: z.string().min(1).max(500),
  description: z.string().max(5000).optional(),
  jiraKey: z.string().optional(),
  jiraUrl: z.string().url().optional(),
});

export const updateTicketSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().max(5000).optional().nullable(),
  status: z.enum(Object.values(TICKET_STATUS) as [string, ...string[]]).optional(),
  finalEstimate: z.number().optional().nullable(),
  order: z.number().int().optional(),
});

export const importJiraTicketsSchema = z.object({
  sessionId: z.string().uuid(),
  jql: z.string().optional(),
  ticketKeys: z.array(z.string()).optional(),
}).refine(data => data.jql || data.ticketKeys, {
  message: 'Either jql or ticketKeys must be provided',
});

// Vote schemas
export const submitVoteSchema = z.object({
  ticketId: z.string().uuid(),
  participantId: z.string().uuid(),
  value: voteValueSchema,
});

// Reaction schema
export const sendReactionSchema = z.object({
  sessionId: z.string().uuid(),
  participantId: z.string().uuid(),
  reaction: z.enum(REACTIONS as unknown as [string, ...string[]]),
});

// WebSocket event schemas
export const wsJoinSessionSchema = z.object({
  sessionId: z.string().uuid(),
  userId: z.string().uuid(),
});

export const wsSubmitVoteSchema = z.object({
  sessionId: z.string().uuid(),
  ticketId: z.string().uuid(),
  participantId: z.string().uuid(),
  value: voteValueSchema,
});

export const wsRevealVotesSchema = z.object({
  sessionId: z.string().uuid(),
  ticketId: z.string().uuid(),
});

export const wsResetVotesSchema = z.object({
  sessionId: z.string().uuid(),
  ticketId: z.string().uuid(),
});

export const wsNextTicketSchema = z.object({
  sessionId: z.string().uuid(),
  ticketId: z.string().uuid(),
});

export const wsSpinWheelSchema = z.object({
  sessionId: z.string().uuid(),
  participantIds: z.array(z.string().uuid()),
});

// Export all schemas
export const schemas = {
  // User
  createUser: createUserSchema,
  updateUser: updateUserSchema,

  // Session
  createSession: createSessionSchema,
  updateSession: updateSessionSchema,
  joinSession: joinSessionSchema,

  // Ticket
  createTicket: createTicketSchema,
  updateTicket: updateTicketSchema,
  importJiraTickets: importJiraTicketsSchema,

  // Vote
  submitVote: submitVoteSchema,

  // Reaction
  sendReaction: sendReactionSchema,

  // WebSocket
  wsJoinSession: wsJoinSessionSchema,
  wsSubmitVote: wsSubmitVoteSchema,
  wsRevealVotes: wsRevealVotesSchema,
  wsResetVotes: wsResetVotesSchema,
  wsNextTicket: wsNextTicketSchema,
  wsSpinWheel: wsSpinWheelSchema,
};
