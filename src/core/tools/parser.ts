/**
 * Tool Call Parser
 * Parse AI responses for tool calls
 */

import type { ToolCall, ToolDefinition } from './schema.js';

/**
 * Parse error
 */
export interface ParseError {
  message: string;
  position?: number;
}

/**
 * Parse result
 */
export interface ParseResult {
  success: boolean;
  calls: ToolCall[];
  errors: ParseError[];
  text: string; // Non-tool text content
}

/**
 * Tool call patterns
 */
const PATTERNS = {
  // JSON block: ```json { "name": "...", "arguments": {...} } ```
  jsonBlock: /```(?:json)?\s*(\{[\s\S]*?\})\s*```/g,

  // Function call: tool_name(arg1, arg2)
  functionCall: /(\w+)\s*\(\s*({[\s\S]*?}|\s*)\s*\)/g,

  // XML-like: <tool name="..."><arg>value</arg></tool>
  xmlTool: /<tool\s+name="(\w+)">([\s\S]*?)<\/tool>/g,

  // Inline JSON: {"tool": "...", "args": {...}}
  inlineJson: /\{"(?:tool|name)":\s*"(\w+)"[^}]*"(?:args|arguments)":\s*(\{[^}]*\})\}/g,
};

/**
 * Parse JSON safely
 */
function safeJsonParse(str: string): unknown | null {
  try {
    return JSON.parse(str);
  } catch {
    // Try to fix common issues
    try {
      // Fix single quotes
      const fixed = str.replace(/'/g, '"');
      return JSON.parse(fixed);
    } catch {
      return null;
    }
  }
}

/**
 * Parse tool calls from AI response
 */
export function parseToolCalls(
  response: string,
  availableTools: ToolDefinition[]
): ParseResult {
  const calls: ToolCall[] = [];
  const errors: ParseError[] = [];
  let text = response;

  const toolNames = new Set(availableTools.map(t => t.name));

  // Try JSON blocks first
  let match;
  while ((match = PATTERNS.jsonBlock.exec(response)) !== null) {
    const json = safeJsonParse(match[1]) as Record<string, unknown> | null;

    if (json && typeof json.name === 'string') {
      if (toolNames.has(json.name)) {
        calls.push({
          name: json.name,
          arguments: (json.arguments as Record<string, unknown>) ?? {},
        });
        text = text.replace(match[0], '');
      } else {
        errors.push({
          message: `Unknown tool: ${json.name}`,
          position: match.index,
        });
      }
    }
  }

  // Try inline JSON
  PATTERNS.inlineJson.lastIndex = 0;
  while ((match = PATTERNS.inlineJson.exec(response)) !== null) {
    const name = match[1];
    const args = safeJsonParse(match[2]) as Record<string, unknown> | null;

    if (toolNames.has(name)) {
      calls.push({
        name,
        arguments: args ?? {},
      });
      text = text.replace(match[0], '');
    }
  }

  // Try function call syntax
  PATTERNS.functionCall.lastIndex = 0;
  while ((match = PATTERNS.functionCall.exec(response)) !== null) {
    const name = match[1];

    // Skip common false positives
    if (['function', 'if', 'while', 'for', 'return', 'console'].includes(name)) {
      continue;
    }

    if (toolNames.has(name)) {
      const argsStr = match[2].trim();
      const args = argsStr ? (safeJsonParse(argsStr) as Record<string, unknown> | null) : {};

      calls.push({
        name,
        arguments: args ?? {},
      });
      text = text.replace(match[0], '');
    }
  }

  return {
    success: calls.length > 0 || errors.length === 0,
    calls,
    errors,
    text: text.trim(),
  };
}

/**
 * Validate tool call arguments
 */
export function validateToolCall(
  call: ToolCall,
  tool: ToolDefinition
): ParseError[] {
  const errors: ParseError[] = [];

  // Check required parameters
  for (const [name, param] of Object.entries(tool.parameters)) {
    if (param.required && !(name in call.arguments)) {
      errors.push({
        message: `Missing required parameter: ${name}`,
      });
    }
  }

  // Check parameter types
  for (const [name, value] of Object.entries(call.arguments)) {
    const param = tool.parameters[name];

    if (!param) {
      errors.push({
        message: `Unknown parameter: ${name}`,
      });
      continue;
    }

    const actualType = Array.isArray(value) ? 'array' : typeof value;

    if (actualType !== param.type && value !== null && value !== undefined) {
      errors.push({
        message: `Parameter ${name} should be ${param.type}, got ${actualType}`,
      });
    }

    // Check enum
    if (param.enum && !param.enum.includes(value as string)) {
      errors.push({
        message: `Parameter ${name} must be one of: ${param.enum.join(', ')}`,
      });
    }
  }

  return errors;
}

/**
 * Check if response contains tool calls
 */
export function hasToolCalls(response: string): boolean {
  return (
    PATTERNS.jsonBlock.test(response) ||
    PATTERNS.inlineJson.test(response) ||
    PATTERNS.xmlTool.test(response)
  );
}

/**
 * Format tool call for display
 */
export function formatToolCall(call: ToolCall): string {
  const args = Object.entries(call.arguments)
    .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
    .join(', ');

  return `${call.name}(${args})`;
}
