/**
 * Tasks Module
 * Task execution framework with file operations and templates
 */

// Core types
export * from './types.js';

// Registry & Executor
export { taskRegistry, type TaskMetadata } from './registry.js';
export { taskExecutor, TaskExecutor, type ExecutionOptions } from './executor.js';

// Approval workflow
export {
  approvalManager,
  ApprovalManager,
  cliApproval,
  autoApproval,
  requiresApproval,
  type ApprovalRequest,
  type ApprovalResult,
  type ApprovalCallback,
} from './approval.js';

// Command execution
export {
  shellTask,
  executeCommand,
  quickExec,
  type ShellInput,
  type ShellOutput,
} from './shell.js';
export {
  assessCommandRisk,
  hasInjectionRisk,
  sanitizeForLog,
  type CommandRisk,
} from './command-safety.js';

// Task implementations
export * from './file-ops.js';
export * from './templates.js';
export {
  webSearch,
  webSearchTask,
  clearSearchCache,
  getSearchCacheStats,
  type SearchInput,
  type SearchResult,
  type SearchOutput,
} from './web-search.js';
