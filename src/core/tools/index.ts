/**
 * Tools Module
 * AI tool use protocol implementation
 */

// Schema & definitions
export {
  type ToolParameter,
  type ParameterType,
  type ToolDefinition,
  type ToolCall,
  type ToolResult,
  BUILT_IN_TOOLS,
  formatToolsForPrompt,
  toJsonSchema,
} from './schema.js';

// Parser
export {
  parseToolCalls,
  validateToolCall,
  hasToolCalls,
  formatToolCall,
  type ParseResult,
  type ParseError,
} from './parser.js';

// Executor
export {
  registerTool,
  getAvailableTools,
  executeTool,
  executeToolChain,
  formatResultsForAI,
  type ToolHandler,
} from './executor.js';
