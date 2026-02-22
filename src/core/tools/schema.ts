/**
 * Tool Schema Definitions
 * JSON Schema-based tool definitions for AI
 */

/**
 * Parameter type
 */
export type ParameterType = 'string' | 'number' | 'boolean' | 'array' | 'object';

/**
 * Tool parameter definition
 */
export interface ToolParameter {
  type: ParameterType;
  description: string;
  required?: boolean;
  default?: unknown;
  enum?: string[];
  items?: ToolParameter; // For array types
  properties?: Record<string, ToolParameter>; // For object types
}

/**
 * Tool definition
 */
export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, ToolParameter>;
  returns?: {
    type: ParameterType;
    description: string;
  };
}

/**
 * Tool call from AI
 */
export interface ToolCall {
  name: string;
  arguments: Record<string, unknown>;
}

/**
 * Tool result
 */
export interface ToolResult {
  success: boolean;
  result?: unknown;
  error?: string;
}

/**
 * Built-in tool definitions
 */
export const BUILT_IN_TOOLS: ToolDefinition[] = [
  {
    name: 'read_file',
    description: 'Read the contents of a file',
    parameters: {
      path: {
        type: 'string',
        description: 'The file path to read',
        required: true,
      },
    },
    returns: {
      type: 'string',
      description: 'The file contents',
    },
  },
  {
    name: 'write_file',
    description: 'Write content to a file',
    parameters: {
      path: {
        type: 'string',
        description: 'The file path to write',
        required: true,
      },
      content: {
        type: 'string',
        description: 'The content to write',
        required: true,
      },
    },
  },
  {
    name: 'list_files',
    description: 'List files in a directory',
    parameters: {
      path: {
        type: 'string',
        description: 'The directory path',
        required: true,
      },
      pattern: {
        type: 'string',
        description: 'Optional glob pattern to filter files',
        required: false,
      },
    },
    returns: {
      type: 'array',
      description: 'List of file names',
    },
  },
  {
    name: 'search_files',
    description: 'Search for text in files',
    parameters: {
      path: {
        type: 'string',
        description: 'The directory to search',
        required: true,
      },
      pattern: {
        type: 'string',
        description: 'The search pattern',
        required: true,
      },
    },
    returns: {
      type: 'array',
      description: 'Matching files and lines',
    },
  },
  {
    name: 'run_command',
    description: 'Execute a shell command',
    parameters: {
      command: {
        type: 'string',
        description: 'The command to execute',
        required: true,
      },
      cwd: {
        type: 'string',
        description: 'Working directory',
        required: false,
      },
    },
    returns: {
      type: 'object',
      description: 'Command output with stdout and stderr',
    },
  },
  {
    name: 'web_search',
    description: 'Search the web for information',
    parameters: {
      query: {
        type: 'string',
        description: 'The search query',
        required: true,
      },
      max_results: {
        type: 'number',
        description: 'Maximum number of results',
        required: false,
        default: 5,
      },
    },
    returns: {
      type: 'array',
      description: 'Search results with title, url, and snippet',
    },
  },
  {
    name: 'create_project',
    description: 'Create a new project from a template',
    parameters: {
      template: {
        type: 'string',
        description: 'Template name (node-basic, node-cli, react-app)',
        required: true,
        enum: ['node-basic', 'node-cli', 'react-app'],
      },
      name: {
        type: 'string',
        description: 'Project name',
        required: true,
      },
      path: {
        type: 'string',
        description: 'Where to create the project',
        required: false,
      },
    },
  },
];

/**
 * Format tool definitions for AI prompt
 */
export function formatToolsForPrompt(tools: ToolDefinition[]): string {
  return tools.map(tool => {
    const params = Object.entries(tool.parameters)
      .map(([name, param]) => {
        const req = param.required ? ' (required)' : ' (optional)';
        const def = param.default !== undefined ? ` default: ${param.default}` : '';
        const enums = param.enum ? ` options: ${param.enum.join(', ')}` : '';
        return `  - ${name}: ${param.type}${req}${enums}${def} - ${param.description}`;
      })
      .join('\n');

    return `### ${tool.name}
${tool.description}
Parameters:
${params}`;
  }).join('\n\n');
}

/**
 * Generate JSON schema for a tool
 */
export function toJsonSchema(tool: ToolDefinition): object {
  const properties: Record<string, object> = {};
  const required: string[] = [];

  for (const [name, param] of Object.entries(tool.parameters)) {
    const prop: Record<string, unknown> = {
      type: param.type,
      description: param.description,
    };

    if (param.enum) {
      prop.enum = param.enum;
    }

    if (param.default !== undefined) {
      prop.default = param.default;
    }

    properties[name] = prop;

    if (param.required) {
      required.push(name);
    }
  }

  return {
    type: 'object',
    properties,
    required,
  };
}
