export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: number;
}

export interface Option {
  id: string;
  text: string;
  // removed 'votes' array, voting is now handled via Ballots on the Decision
}

export interface Ballot {
  userId: string;
  userName: string;
  rankings: Record<string, number>; // optionId -> rank (1 is best)
  isAnonymous: boolean;
  timestamp: number;
}

export enum DecisionStatus {
  ACTIVE = 'active',
  FINALIZED = 'finalized'
}

export interface Decision {
  id: string;
  title: string;
  description: string;
  creatorId: string;
  invitees: string[]; 
  status: DecisionStatus;
  options: Option[];
  ballots: Ballot[]; // New field for storing ranked votes
  comments: Comment[];
  createdAt: number;
  finalDecisionId?: string;
}

export interface User {
  id: string;
  name: string;
}

export type ViewState = 'HOME' | 'CREATE' | 'DETAIL';