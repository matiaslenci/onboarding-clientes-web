export type UserRole = 'super_admin' | 'admin' | 'employee';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyId?: string;
  avatarUrl?: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  status: 'active' | 'archived' | 'onboarding';
  currentPhaseId?: string;
  progressPct: number;
  createdAt: string;
  scope?: string[];
  logoUrl?: string;
}

export type ActivityStatus =
  | 'pending'
  | 'in_progress'
  | 'blocked_by_client'
  | 'completed';

export interface Activity {
  id: string;
  phaseId: string;
  title: string;
  description?: string;
  week?: number;
  status: ActivityStatus;
  blockedReason?: string;
  order: number;
}

export interface Phase {
  id: string;
  companyId: string;
  title: string;
  order: number;
  activities: Activity[];
}

export interface AccessItem {
  id: string;
  companyId: string;
  title: string;
  instructions: string;
  completed: boolean;
  completedBy?: string;
  completedAt?: string;
  note?: string;
}

export interface DocumentPage {
  id: string;
  companyId: string;
  category: string;
  title: string;
  contentJson: unknown;
  contentText?: string;
  status: 'draft' | 'published';
  updatedAt: string;
  completedBy?: string[];
}

export interface Deliverable {
  id: string;
  companyId: string;
  title: string;
  description?: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
  downloads: number;
  url?: string;
}

export interface FirstStep {
  id: string;
  title: string;
  description: string;
  targetRoute: string;
  completed: boolean;
}

export interface WelcomeContent {
  companyId: string;
  greetingMarkdown: string;
  firstSteps: FirstStep[];
}

export interface Notification {
  id: string;
  companyId: string;
  message: string;
  createdAt: string;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
  link?: string;
}

export interface Invitation {
  token: string;
  email: string;
  companyId: string;
  role: 'admin' | 'employee';
  used: boolean;
}

export interface TrainingProgressRow {
  userId: string;
  userName: string;
  completed: number;
  total: number;
}
