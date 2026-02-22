/**
 * Shell Command Execution
 * Safe shell command execution with approval workflow
 */

import { spawn } from 'child_process';
import type { Task, TaskContext, TaskResult, ValidationResult } from './types.js';
import { assessCommandRisk, hasInjectionRisk, sanitizeForLog } from './command-safety.js';

/**
 * Shell command input
 */
export interface ShellInput {
  command: string;
  cwd?: string;
  env?: Record<string, string>;
  timeout?: number;
  shell?: string;
}

/**
 * Shell command output
 */
export interface ShellOutput {
  stdout: string;
  stderr: string;
  exitCode: number;
  signal?: string;
  timedOut: boolean;
}

/**
 * Execute a shell command
 */
export async function executeCommand(
  input: ShellInput,
  context: TaskContext
): Promise<ShellOutput> {
  const cwd = input.cwd ?? context.workingDir;
  const timeout = input.timeout ?? context.timeout;

  // Determine shell based on platform
  const isWindows = process.platform === 'win32';
  const shell = input.shell ?? (isWindows ? 'cmd.exe' : '/bin/sh');
  const shellArgs = isWindows ? ['/c', input.command] : ['-c', input.command];

  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const proc = spawn(shell, shellArgs, {
      cwd,
      env: { ...process.env, ...input.env },
      timeout,
      windowsHide: true,
    });

    // Timeout handler
    const timeoutId = setTimeout(() => {
      timedOut = true;
      proc.kill('SIGTERM');
    }, timeout);

    proc.stdout?.on('data', (data) => {
      stdout += data.toString();
    });

    proc.stderr?.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code, signal) => {
      clearTimeout(timeoutId);
      resolve({
        stdout: stdout.trim(),
        stderr: stderr.trim(),
        exitCode: code ?? (timedOut ? -1 : 1),
        signal: signal ?? undefined,
        timedOut,
      });
    });

    proc.on('error', (error) => {
      clearTimeout(timeoutId);
      resolve({
        stdout: '',
        stderr: error.message,
        exitCode: 1,
        timedOut: false,
      });
    });
  });
}

/**
 * Shell Command Task
 * Task wrapper for shell command execution
 */
export const shellTask: Task<ShellInput, ShellOutput> = {
  name: 'shell.execute',
  description: 'Execute a shell command',
  riskLevel: 'high',

  async validate(input: ShellInput, context: TaskContext): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check permission
    if (!context.permissions.allowShellExec) {
      errors.push('Shell execution is not permitted');
    }

    // Check command
    if (!input.command || input.command.trim() === '') {
      errors.push('Command cannot be empty');
    }

    // Check for injection risks
    if (hasInjectionRisk(input.command)) {
      warnings.push('Command contains chaining or substitution - review carefully');
    }

    // Assess risk
    const risk = assessCommandRisk(input.command);

    if (!risk.allowed) {
      errors.push(risk.reason ?? 'Command is not allowed');
    }

    if (risk.riskLevel === 'dangerous') {
      warnings.push(`Dangerous command: ${risk.reason}`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  },

  async execute(input: ShellInput, context: TaskContext): Promise<TaskResult<ShellOutput>> {
    const startTime = Date.now();

    try {
      const output = await executeCommand(input, context);

      const success = output.exitCode === 0 && !output.timedOut;

      return {
        success,
        data: output,
        error: success ? undefined : (output.stderr || `Exit code: ${output.exitCode}`),
        duration: Date.now() - startTime,
        logs: [
          {
            timestamp: new Date(),
            level: 'info',
            message: `Command: ${sanitizeForLog(input.command)}`,
          },
          {
            timestamp: new Date(),
            level: success ? 'info' : 'error',
            message: `Exit code: ${output.exitCode}${output.timedOut ? ' (timed out)' : ''}`,
          },
        ],
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        duration: Date.now() - startTime,
        logs: [
          {
            timestamp: new Date(),
            level: 'error',
            message: `Execution failed: ${error}`,
          },
        ],
      };
    }
  },

  async preview(input: ShellInput, context: TaskContext): Promise<string> {
    const risk = assessCommandRisk(input.command);
    const cwd = input.cwd ?? context.workingDir;

    return `Execute command in ${cwd}:
  $ ${sanitizeForLog(input.command)}

Risk level: ${risk.riskLevel}
${risk.reason ? `Note: ${risk.reason}` : ''}`;
  },
};

/**
 * Quick command execution (for safe commands)
 */
export async function quickExec(command: string, cwd?: string): Promise<ShellOutput> {
  const risk = assessCommandRisk(command);

  if (!risk.allowed) {
    return {
      stdout: '',
      stderr: `Command blocked: ${risk.reason}`,
      exitCode: 1,
      timedOut: false,
    };
  }

  if (risk.requiresApproval) {
    return {
      stdout: '',
      stderr: 'Command requires approval - use executeCommand with proper context',
      exitCode: 1,
      timedOut: false,
    };
  }

  return executeCommand(
    { command, cwd },
    {
      workingDir: cwd ?? process.cwd(),
      permissions: {
        allowFileRead: true,
        allowFileWrite: false,
        allowFileDelete: false,
        allowShellExec: true,
        allowNetworkAccess: false,
        allowedPaths: [],
        blockedPaths: [],
        alwaysApproved: [],
      },
      dryRun: false,
      timeout: 30000,
    }
  );
}
