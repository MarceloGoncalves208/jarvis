/**
 * Tool Executor
 * Execute tool calls and return results
 */

import type { ToolCall, ToolResult, ToolDefinition } from './schema.js';
import { BUILT_IN_TOOLS } from './schema.js';
import { validateToolCall } from './parser.js';
import { readFile, writeFile, listDirectory, searchFiles } from '../tasks/file-ops.js';
import { quickExec, executeCommand } from '../tasks/shell.js';
import { webSearch } from '../tasks/web-search.js';
import { createProject } from '../tasks/templates.js';

/**
 * Tool handler function type
 */
export type ToolHandler = (args: Record<string, unknown>) => Promise<ToolResult>;

/**
 * Tool registry
 */
const toolHandlers = new Map<string, ToolHandler>();

/**
 * Register a tool handler
 */
export function registerTool(name: string, handler: ToolHandler): void {
  toolHandlers.set(name, handler);
}

/**
 * Get available tools
 */
export function getAvailableTools(): ToolDefinition[] {
  return BUILT_IN_TOOLS.filter(t => toolHandlers.has(t.name));
}

/**
 * Execute a single tool call
 */
export async function executeTool(call: ToolCall): Promise<ToolResult> {
  const handler = toolHandlers.get(call.name);

  if (!handler) {
    return {
      success: false,
      error: `Tool "${call.name}" is not available`,
    };
  }

  // Find tool definition and validate
  const toolDef = BUILT_IN_TOOLS.find(t => t.name === call.name);
  if (toolDef) {
    const errors = validateToolCall(call, toolDef);
    if (errors.length > 0) {
      return {
        success: false,
        error: errors.map(e => e.message).join('; '),
      };
    }
  }

  try {
    return await handler(call.arguments);
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Execute multiple tool calls in sequence
 */
export async function executeToolChain(
  calls: ToolCall[]
): Promise<Map<string, ToolResult>> {
  const results = new Map<string, ToolResult>();

  for (let i = 0; i < calls.length; i++) {
    const call = calls[i];
    const key = `${call.name}_${i}`;
    const result = await executeTool(call);
    results.set(key, result);

    // Stop on first failure if critical
    if (!result.success) {
      break;
    }
  }

  return results;
}

/**
 * Format tool results for AI
 */
export function formatResultsForAI(results: Map<string, ToolResult>): string {
  const parts: string[] = [];

  for (const [key, result] of results) {
    const toolName = key.split('_')[0];

    if (result.success) {
      const resultStr = typeof result.result === 'string'
        ? result.result
        : JSON.stringify(result.result, null, 2);

      parts.push(`## ${toolName} Result:\n${resultStr}`);
    } else {
      parts.push(`## ${toolName} Error:\n${result.error}`);
    }
  }

  return parts.join('\n\n');
}

// Register built-in tool handlers
registerTool('read_file', async (args) => {
  try {
    const content = await readFile(args.path as string);
    return { success: true, result: content };
  } catch (error) {
    return { success: false, error: String(error) };
  }
});

registerTool('write_file', async (args) => {
  try {
    await writeFile(args.path as string, args.content as string);
    return { success: true, result: `File written: ${args.path}` };
  } catch (error) {
    return { success: false, error: String(error) };
  }
});

registerTool('list_files', async (args) => {
  try {
    const files = await listDirectory(args.path as string, args.pattern as string | undefined);
    return { success: true, result: files };
  } catch (error) {
    return { success: false, error: String(error) };
  }
});

registerTool('search_files', async (args) => {
  try {
    const results = await searchFiles(args.path as string, args.pattern as string);
    return { success: true, result: results };
  } catch (error) {
    return { success: false, error: String(error) };
  }
});

registerTool('run_command', async (args) => {
  try {
    // Use quickExec for safe commands
    const result = await quickExec(args.command as string, args.cwd as string | undefined);

    if (result.exitCode !== 0) {
      return {
        success: false,
        error: result.stderr || `Exit code: ${result.exitCode}`,
        result: { stdout: result.stdout, stderr: result.stderr },
      };
    }

    return { success: true, result: result.stdout };
  } catch (error) {
    return { success: false, error: String(error) };
  }
});

registerTool('web_search', async (args) => {
  try {
    const results = await webSearch(
      args.query as string,
      (args.max_results as number) ?? 5
    );

    // Format for AI consumption
    const formatted = results.results.map(r => ({
      title: r.title,
      url: r.url,
      snippet: r.snippet,
    }));

    return { success: true, result: formatted };
  } catch (error) {
    return { success: false, error: String(error) };
  }
});

registerTool('create_project', async (args) => {
  try {
    const targetPath = (args.path as string) ?? process.cwd();
    await createProject(
      args.template as string,
      args.name as string,
      targetPath
    );
    return {
      success: true,
      result: `Project "${args.name}" created from template "${args.template}" in ${targetPath}`,
    };
  } catch (error) {
    return { success: false, error: String(error) };
  }
});
