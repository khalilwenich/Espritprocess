// Shared TypeScript types between API and Web
export type UserRole =
  | 'student'
  | 'parent'
  | 'teacher'
  | 'pedagogical_manager'
  | 'admin_manager'
  | 'director'
  | 'supplier'
  | 'admin';

export type Language = 'fr' | 'ar' | 'en';

export type ProcedureStatus = 'draft' | 'published' | 'archived';

export type InstanceStatus =
  | 'in_progress'
  | 'awaiting_approval'
  | 'completed'
  | 'rejected'
  | 'cancelled';

export type ActionType =
  | 'form_fill'
  | 'document_upload'
  | 'approval'
  | 'notification'
  | 'decision';

export type FinancialType = 'tuition' | 'invoice' | 'payment' | 'refund';
export type FinancialStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';

export type InternshipType = 'summer' | 'final_project' | 'mandatory';
export type InternshipStatus =
  | 'proposed'
  | 'pending_validation'
  | 'active'
  | 'completed'
  | 'cancelled';

export type EventType = 'conference' | 'workshop' | 'cultural' | 'sports' | 'graduation';
export type EventStatus =
  | 'planned'
  | 'open_registration'
  | 'ongoing'
  | 'completed'
  | 'cancelled';

export interface ApiResponse<T> {
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
