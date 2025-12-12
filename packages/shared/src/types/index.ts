import type { VoteValue, Reaction } from '../constants/index.js';

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: Date;
}

// Session types
export interface Session {
  id: string;
  name: string;
  hostId: string;
  status: 'waiting' | 'voting' | 'revealed';
  currentTicketId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionWithDetails extends Session {
  host: User;
  participants: Participant[];
  tickets: Ticket[];
  currentTicket?: Ticket;
}

// Participant types
export interface Participant {
  id: string;
  sessionId: string;
  userId: string;
  role: 'host' | 'voter' | 'observer';
  isOnline: boolean;
  joinedAt: Date;
  user: User;
}

// Ticket types
export interface Ticket {
  id: string;
  sessionId: string;
  title: string;
  description?: string;
  jiraKey?: string;
  jiraUrl?: string;
  status: 'pending' | 'voting' | 'completed' | 'skipped';
  finalEstimate?: number;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TicketWithVotes extends Ticket {
  votes: Vote[];
}

// Vote types
export interface Vote {
  id: string;
  ticketId: string;
  participantId: string;
  value: VoteValue;
  createdAt: Date;
  participant: Participant;
}

// Jira integration types
export interface JiraTicket {
  key: string;
  summary: string;
  description?: string;
  url: string;
  issueType: string;
  priority?: string;
  labels?: string[];
}

export interface JiraImportRequest {
  sessionId: string;
  jql?: string;
  ticketKeys?: string[];
}

// WebSocket message types
export interface WSMessage<T = unknown> {
  event: string;
  data: T;
  timestamp: number;
}

export interface JoinSessionData {
  sessionId: string;
  userId: string;
}

export interface SubmitVoteData {
  sessionId: string;
  ticketId: string;
  participantId: string;
  value: VoteValue;
}

export interface RevealVotesData {
  sessionId: string;
  ticketId: string;
}

export interface ResetVotesData {
  sessionId: string;
  ticketId: string;
}

export interface NextTicketData {
  sessionId: string;
  ticketId: string;
}

export interface SpinWheelData {
  sessionId: string;
  participantIds: string[];
}

export interface WheelResultData {
  selectedParticipantId: string;
  participant: Participant;
}

export interface SendReactionData {
  sessionId: string;
  participantId: string;
  reaction: Reaction;
}

export interface ReactionReceivedData {
  participantId: string;
  participant: Participant;
  reaction: Reaction;
}

export interface VotingStats {
  totalVotes: number;
  average: number;
  median: number;
  mode: number[];
  min: number;
  max: number;
  consensus: boolean;
  votes: Array<{
    value: VoteValue;
    count: number;
    percentage: number;
  }>;
}

// API response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
