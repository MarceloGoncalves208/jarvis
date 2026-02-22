/**
 * User Approval Workflow
 * Handles approval for sensitive operations
 */

import * as readline from 'readline';
import type { Task, RiskLevel, TaskContext } from './types.js';

/**
 * Approval request
 */
export interface ApprovalRequest {
  taskName: string;
  description: string;
  riskLevel: RiskLevel;
  preview?: string;
  timeout?: number;
}

/**
 * Approval result
 */
export interface ApprovalResult {
  approved: boolean;
  alwaysApprove: boolean;
  reason?: string;
  timedOut: boolean;
}

/**
 * Approval callback type
 */
export type ApprovalCallback = (request: ApprovalRequest) => Promise<ApprovalResult>;

/**
 * Default approval timeout (30 seconds)
 */
const DEFAULT_TIMEOUT = 30000;

/**
 * Risk level descriptions
 */
const RISK_DESCRIPTIONS: Record<RiskLevel, string> = {
  low: 'Low risk - read-only operation',
  medium: 'Medium risk - modifies files or state',
  high: 'High risk - potentially destructive',
  critical: 'Critical risk - system-level changes',
};

/**
 * Risk level colors (ANSI)
 */
const RISK_COLORS: Record<RiskLevel, string> = {
  low: '\x1b[32m',      // green
  medium: '\x1b[33m',   // yellow
  high: '\x1b[31m',     // red
  critical: '\x1b[35m', // magenta
};

const RESET = '\x1b[0m';

/**
 * Interactive CLI approval
 */
export async function cliApproval(request: ApprovalRequest): Promise<ApprovalResult> {
  const timeout = request.timeout ?? DEFAULT_TIMEOUT;
  const color = RISK_COLORS[request.riskLevel];

  console.log('\n' + '─'.repeat(50));
  console.log(`${color}⚠️  Approval Required${RESET}`);
  console.log('─'.repeat(50));
  console.log(`Task: ${request.taskName}`);
  console.log(`Risk: ${color}${request.riskLevel.toUpperCase()}${RESET} - ${RISK_DESCRIPTIONS[request.riskLevel]}`);
  console.log(`Description: ${request.description}`);

  if (request.preview) {
    console.log('\nPreview:');
    console.log(request.preview.split('\n').map(l => '  ' + l).join('\n'));
  }

  console.log('─'.repeat(50));
  console.log('Options: [y]es, [n]o, [a]lways approve this task');
  console.log(`Timeout: ${timeout / 1000}s (default: no)\n`);

  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const timeoutId = setTimeout(() => {
      console.log('\n⏱️  Approval timed out - defaulting to deny');
      rl.close();
      resolve({
        approved: false,
        alwaysApprove: false,
        timedOut: true,
      });
    }, timeout);

    rl.question('Approve? ', (answer) => {
      clearTimeout(timeoutId);
      rl.close();

      const normalized = answer.toLowerCase().trim();

      if (normalized === 'y' || normalized === 'yes') {
        resolve({
          approved: true,
          alwaysApprove: false,
          timedOut: false,
        });
      } else if (normalized === 'a' || normalized === 'always') {
        resolve({
          approved: true,
          alwaysApprove: true,
          timedOut: false,
        });
      } else {
        resolve({
          approved: false,
          alwaysApprove: false,
          reason: normalized === 'n' || normalized === 'no' ? 'User denied' : 'Invalid response',
          timedOut: false,
        });
      }
    });
  });
}

/**
 * Auto-approve callback (for testing/automation)
 */
export function autoApproval(approve: boolean = true): ApprovalCallback {
  return async () => ({
    approved: approve,
    alwaysApprove: false,
    timedOut: false,
  });
}

/**
 * Check if task requires approval based on risk
 */
export function requiresApproval(task: Task, context: TaskContext): boolean {
  // Already in always-approved list
  if (context.permissions.alwaysApproved.includes(task.name)) {
    return false;
  }

  // Low risk tasks don't need approval
  if (task.riskLevel === 'low') {
    return false;
  }

  // Medium and higher require approval
  return true;
}

/**
 * Approval Manager
 * Manages approval state and callbacks
 */
export class ApprovalManager {
  private alwaysApproved: Set<string> = new Set();
  private approvalCallback: ApprovalCallback;

  constructor(callback?: ApprovalCallback) {
    this.approvalCallback = callback ?? cliApproval;
  }

  /**
   * Request approval for a task
   */
  async requestApproval(request: ApprovalRequest): Promise<ApprovalResult> {
    // Check if always approved
    if (this.alwaysApproved.has(request.taskName)) {
      return {
        approved: true,
        alwaysApprove: true,
        timedOut: false,
      };
    }

    const result = await this.approvalCallback(request);

    // Remember if user chose "always"
    if (result.approved && result.alwaysApprove) {
      this.alwaysApproved.add(request.taskName);
    }

    return result;
  }

  /**
   * Add task to always-approved list
   */
  addAlwaysApproved(taskName: string): void {
    this.alwaysApproved.add(taskName);
  }

  /**
   * Remove task from always-approved list
   */
  removeAlwaysApproved(taskName: string): void {
    this.alwaysApproved.delete(taskName);
  }

  /**
   * Get always-approved list
   */
  getAlwaysApproved(): string[] {
    return Array.from(this.alwaysApproved);
  }

  /**
   * Clear always-approved list
   */
  clearAlwaysApproved(): void {
    this.alwaysApproved.clear();
  }

  /**
   * Set approval callback
   */
  setCallback(callback: ApprovalCallback): void {
    this.approvalCallback = callback;
  }
}

// Default instance
export const approvalManager = new ApprovalManager();
