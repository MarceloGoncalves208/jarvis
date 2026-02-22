/**
 * Task Framework Types
 * Core interfaces for task execution
 */

/**
 * Risk levels for operations
 */
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

/**
 * Task execution status
 */
export type TaskStatus = 'pending' | 'approved' | 'running' | 'completed' | 'failed' | 'cancelled' | 'rolled_back';

/**
 * Task execution context
 */
export interface TaskContext {
  userId?: string;
  workingDir: string;
  permissions: TaskPermissions;
  dryRun: boolean;
  timeout: number;
}

/**
 * Task permissions
 */
export interface TaskPermissions {
  allowFileRead: boolean;
  allowFileWrite: boolean;
  allowFileDelete: boolean;
  allowShellExec: boolean;
  allowNetworkAccess: boolean;
  allowedPaths: string[];
  blockedPaths: string[];
  alwaysApproved: string[];  // Task names that skip approval
}

/**
 * Task execution result
 */
export interface TaskResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  duration: number;
  logs: TaskLog[];
}

/**
 * Task log entry
 */
export interface TaskLog {
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  metadata?: Record<string, unknown>;
}

/**
 * Task definition interface
 */
export interface Task<TInput = unknown, TOutput = unknown> {
  /** Unique task name */
  name: string;

  /** Human-readable description */
  description: string;

  /** Risk level for approval workflow */
  riskLevel: RiskLevel;

  /** Validate input before execution */
  validate(input: TInput, context: TaskContext): Promise<ValidationResult>;

  /** Execute the task */
  execute(input: TInput, context: TaskContext): Promise<TaskResult<TOutput>>;

  /** Rollback changes (if supported) */
  rollback?(input: TInput, context: TaskContext): Promise<TaskResult<void>>;

  /** Preview what will happen (for approval) */
  preview?(input: TInput, context: TaskContext): Promise<string>;
}

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Task execution request
 */
export interface TaskRequest<T = unknown> {
  taskName: string;
  input: T;
  context?: Partial<TaskContext>;
  requireApproval?: boolean;
}

/**
 * Task audit entry
 */
export interface TaskAudit {
  id: string;
  taskName: string;
  input: unknown;
  status: TaskStatus;
  result?: TaskResult;
  startedAt: Date;
  completedAt?: Date;
  userId?: string;
  approvedBy?: string;
}

/**
 * Default permissions (restrictive)
 */
export const DEFAULT_PERMISSIONS: TaskPermissions = {
  allowFileRead: true,
  allowFileWrite: false,
  allowFileDelete: false,
  allowShellExec: false,
  allowNetworkAccess: false,
  allowedPaths: [],
  blockedPaths: ['/etc', '/usr', '/bin', '/sbin', 'C:\\Windows', 'C:\\Program Files'],
  alwaysApproved: [],
};

/**
 * Default context
 */
export const DEFAULT_CONTEXT: TaskContext = {
  workingDir: process.cwd(),
  permissions: DEFAULT_PERMISSIONS,
  dryRun: false,
  timeout: 30000,
};
