/**
 * Task Executor
 * Executes tasks with logging, audit, and error handling
 */

import { randomUUID } from 'crypto';
import type {
  Task,
  TaskContext,
  TaskResult,
  TaskRequest,
  TaskAudit,
  TaskLog,
  TaskStatus,
  RiskLevel,
} from './types.js';
import { DEFAULT_CONTEXT } from './types.js';
import { taskRegistry } from './registry.js';

/**
 * Execution options
 */
export interface ExecutionOptions {
  skipValidation?: boolean;
  skipApproval?: boolean;
  onLog?: (log: TaskLog) => void;
  onStatusChange?: (status: TaskStatus) => void;
}

/**
 * Task Executor
 * Handles task execution with full lifecycle management
 */
export class TaskExecutor {
  private auditLog: TaskAudit[] = [];
  private maxAuditSize = 1000;

  /**
   * Execute a task by name
   */
  async execute<TInput, TOutput>(
    request: TaskRequest<TInput>,
    options: ExecutionOptions = {}
  ): Promise<TaskResult<TOutput>> {
    const startTime = Date.now();
    const logs: TaskLog[] = [];

    const log = (level: TaskLog['level'], message: string, metadata?: Record<string, unknown>) => {
      const entry: TaskLog = { timestamp: new Date(), level, message, metadata };
      logs.push(entry);
      options.onLog?.(entry);
    };

    // Get task
    const task = taskRegistry.get<TInput, TOutput>(request.taskName);
    if (!task) {
      return {
        success: false,
        error: `Task "${request.taskName}" not found`,
        duration: Date.now() - startTime,
        logs,
      };
    }

    // Build context
    const context: TaskContext = {
      ...DEFAULT_CONTEXT,
      ...request.context,
    };

    // Create audit entry
    const audit: TaskAudit = {
      id: randomUUID(),
      taskName: request.taskName,
      input: request.input,
      status: 'pending',
      startedAt: new Date(),
      userId: context.userId,
    };

    try {
      // Validation
      if (!options.skipValidation) {
        log('info', `Validating task "${task.name}"...`);
        options.onStatusChange?.('pending');

        const validation = await task.validate(request.input, context);

        if (!validation.valid) {
          audit.status = 'failed';
          return {
            success: false,
            error: `Validation failed: ${validation.errors.join(', ')}`,
            duration: Date.now() - startTime,
            logs,
          };
        }

        if (validation.warnings.length > 0) {
          for (const warning of validation.warnings) {
            log('warn', warning);
          }
        }
      }

      // Check approval requirements
      if (this.requiresApproval(task, context) && !options.skipApproval) {
        audit.status = 'pending';
        log('info', `Task "${task.name}" requires approval (risk: ${task.riskLevel})`);

        // In a real implementation, this would pause for user input
        // For now, we'll check if it's in the always-approved list
        if (!context.permissions.alwaysApproved.includes(task.name)) {
          return {
            success: false,
            error: 'Task requires user approval',
            duration: Date.now() - startTime,
            logs,
          };
        }

        audit.approvedBy = 'auto';
      }

      audit.status = 'approved';
      options.onStatusChange?.('approved');

      // Dry run check
      if (context.dryRun) {
        log('info', 'Dry run mode - skipping execution');
        if (task.preview) {
          const preview = await task.preview(request.input, context);
          log('info', `Preview: ${preview}`);
        }
        return {
          success: true,
          duration: Date.now() - startTime,
          logs,
        };
      }

      // Execute
      log('info', `Executing task "${task.name}"...`);
      audit.status = 'running';
      options.onStatusChange?.('running');

      const result = await this.executeWithTimeout(
        () => task.execute(request.input, context),
        context.timeout
      );

      // Merge logs
      result.logs = [...logs, ...result.logs];

      // Update audit
      audit.status = result.success ? 'completed' : 'failed';
      audit.result = result;
      audit.completedAt = new Date();

      options.onStatusChange?.(audit.status);
      log(result.success ? 'info' : 'error', `Task "${task.name}" ${audit.status}`);

      this.addAudit(audit);

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      log('error', `Task execution failed: ${errorMessage}`);

      audit.status = 'failed';
      audit.completedAt = new Date();
      this.addAudit(audit);

      options.onStatusChange?.('failed');

      return {
        success: false,
        error: errorMessage,
        duration: Date.now() - startTime,
        logs,
      };
    }
  }

  /**
   * Execute with timeout
   */
  private async executeWithTimeout<T>(
    fn: () => Promise<T>,
    timeout: number
  ): Promise<T> {
    return Promise.race([
      fn(),
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error(`Task timed out after ${timeout}ms`)), timeout)
      ),
    ]);
  }

  /**
   * Check if task requires approval
   */
  private requiresApproval(task: Task, context: TaskContext): boolean {
    const riskRequiresApproval: RiskLevel[] = ['medium', 'high', 'critical'];

    if (riskRequiresApproval.includes(task.riskLevel)) {
      return true;
    }

    // Check specific permissions
    if (task.riskLevel === 'low') {
      return false;
    }

    return false;
  }

  /**
   * Rollback a task
   */
  async rollback<TInput>(
    taskName: string,
    input: TInput,
    context?: Partial<TaskContext>
  ): Promise<TaskResult<void>> {
    const task = taskRegistry.get<TInput, unknown>(taskName);

    if (!task) {
      return {
        success: false,
        error: `Task "${taskName}" not found`,
        duration: 0,
        logs: [],
      };
    }

    if (!task.rollback) {
      return {
        success: false,
        error: `Task "${taskName}" does not support rollback`,
        duration: 0,
        logs: [],
      };
    }

    const fullContext: TaskContext = {
      ...DEFAULT_CONTEXT,
      ...context,
    };

    const startTime = Date.now();

    try {
      const result = await task.rollback(input, fullContext);
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        duration: Date.now() - startTime,
        logs: [],
      };
    }
  }

  /**
   * Preview a task
   */
  async preview<TInput>(
    taskName: string,
    input: TInput,
    context?: Partial<TaskContext>
  ): Promise<string> {
    const task = taskRegistry.get<TInput, unknown>(taskName);

    if (!task) {
      return `Task "${taskName}" not found`;
    }

    if (!task.preview) {
      return `Task "${taskName}": ${task.description}`;
    }

    const fullContext: TaskContext = {
      ...DEFAULT_CONTEXT,
      ...context,
    };

    return task.preview(input, fullContext);
  }

  /**
   * Add audit entry
   */
  private addAudit(audit: TaskAudit): void {
    this.auditLog.push(audit);

    // Trim if too large
    if (this.auditLog.length > this.maxAuditSize) {
      this.auditLog = this.auditLog.slice(-this.maxAuditSize);
    }
  }

  /**
   * Get audit log
   */
  getAuditLog(limit?: number): TaskAudit[] {
    if (limit) {
      return this.auditLog.slice(-limit);
    }
    return [...this.auditLog];
  }

  /**
   * Get audit by task name
   */
  getAuditByTask(taskName: string, limit?: number): TaskAudit[] {
    const filtered = this.auditLog.filter(a => a.taskName === taskName);
    if (limit) {
      return filtered.slice(-limit);
    }
    return filtered;
  }

  /**
   * Clear audit log
   */
  clearAuditLog(): void {
    this.auditLog = [];
  }
}

// Default executor instance
export const taskExecutor = new TaskExecutor();
