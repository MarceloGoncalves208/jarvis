/**
 * Command Safety
 * Whitelist/blacklist for shell commands
 */

/**
 * Command risk assessment result
 */
export interface CommandRisk {
  allowed: boolean;
  riskLevel: 'safe' | 'caution' | 'dangerous' | 'blocked';
  reason?: string;
  requiresApproval: boolean;
}

/**
 * Safe commands that auto-approve
 */
const SAFE_COMMANDS = new Set([
  // Read operations
  'ls', 'dir', 'cat', 'head', 'tail', 'less', 'more',
  'pwd', 'echo', 'whoami', 'date', 'cal',
  'find', 'grep', 'awk', 'sed', 'wc', 'sort', 'uniq',
  'tree', 'file', 'stat', 'df', 'du',

  // Package info (read only)
  'npm list', 'npm ls', 'npm view', 'npm info',
  'yarn list', 'yarn info',
  'pip list', 'pip show',
  'node --version', 'npm --version', 'python --version',

  // Git read operations
  'git status', 'git log', 'git diff', 'git branch',
  'git remote', 'git show', 'git ls-files',

  // System info
  'uname', 'hostname', 'uptime', 'free', 'top',
  'ps', 'env', 'printenv',
]);

/**
 * Caution commands - allowed but require review
 */
const CAUTION_COMMANDS = new Set([
  // File creation/modification
  'touch', 'mkdir', 'cp', 'mv',
  'chmod', 'chown',

  // Package install
  'npm install', 'npm i', 'npm ci',
  'yarn install', 'yarn add',
  'pip install',

  // Git write operations
  'git add', 'git commit', 'git checkout', 'git merge',
  'git stash', 'git pull', 'git fetch',

  // Build commands
  'npm run', 'yarn run', 'make',
  'tsc', 'webpack', 'vite', 'esbuild',
]);

/**
 * Dangerous patterns - require explicit approval
 */
const DANGEROUS_PATTERNS = [
  /rm\s+(-[rf]+\s+)?[\/~]/, // rm with paths starting with / or ~
  /rm\s+-rf?\s+\*/, // rm -rf *
  /rm\s+-rf\s+\./, // rm -rf .
  />\s*\//, // redirect to root paths
  /sudo\s+/, // sudo commands
  /chmod\s+777/, // world-writable
  /curl.*\|\s*(ba)?sh/, // curl pipe to shell
  /wget.*\|\s*(ba)?sh/, // wget pipe to shell
  /eval\s+/, // eval
  /:\(\)\{.*\}/, // fork bomb pattern
  /mkfs/, // format drives
  /dd\s+.*of=\/dev/, // dd to devices
];

/**
 * Blocked commands - never allowed
 */
const BLOCKED_PATTERNS = [
  /rm\s+-rf\s+\/($|\s)/, // rm -rf /
  /rm\s+-rf\s+\/\*/, // rm -rf /*
  /rm\s+-rf\s+~\/?\s*$/, // rm -rf ~ or rm -rf ~/
  />\s*\/dev\/sd/, // write to drives
  /format\s+[a-z]:/, // Windows format
  /del\s+\/[sfq]+\s+[a-z]:\\/, // Windows del system dirs
  /shutdown/, // shutdown
  /reboot/, // reboot
  /init\s+[06]/, // init 0 or 6
  /halt/, // halt
  /poweroff/, // poweroff
];

/**
 * Assess command risk
 */
export function assessCommandRisk(command: string): CommandRisk {
  const trimmed = command.trim().toLowerCase();

  // Check blocked patterns first
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        allowed: false,
        riskLevel: 'blocked',
        reason: 'Command is blocked for safety',
        requiresApproval: false,
      };
    }
  }

  // Check dangerous patterns
  for (const pattern of DANGEROUS_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        allowed: true,
        riskLevel: 'dangerous',
        reason: 'Command has potentially destructive patterns',
        requiresApproval: true,
      };
    }
  }

  // Check if it's a safe command
  const baseCommand = trimmed.split(/\s+/)[0];
  const commandWithArgs = trimmed.split('|')[0].trim(); // Before any pipe

  if (SAFE_COMMANDS.has(baseCommand) || SAFE_COMMANDS.has(commandWithArgs)) {
    return {
      allowed: true,
      riskLevel: 'safe',
      requiresApproval: false,
    };
  }

  // Check caution commands
  for (const cautionCmd of CAUTION_COMMANDS) {
    if (trimmed.startsWith(cautionCmd)) {
      return {
        allowed: true,
        riskLevel: 'caution',
        reason: 'Command modifies files or system state',
        requiresApproval: true,
      };
    }
  }

  // Default: unknown command requires approval
  return {
    allowed: true,
    riskLevel: 'caution',
    reason: 'Unknown command - review recommended',
    requiresApproval: true,
  };
}

/**
 * Check if command contains shell injection
 */
export function hasInjectionRisk(command: string): boolean {
  const injectionPatterns = [
    /;\s*\w/, // command chaining with ;
    /\|\|/, // OR operator
    /&&/, // AND operator
    /\$\(/, // command substitution
    /`[^`]+`/, // backtick substitution
    /\$\{/, // variable expansion
  ];

  // Allow safe chaining patterns
  const safePatterns = [
    /npm\s+(install|i|ci)\s+&&\s+npm\s+(run|start|test|build)/, // npm install && npm run
    /cd\s+\S+\s+&&\s+(ls|npm|yarn|git)/, // cd && safe command
  ];

  for (const safe of safePatterns) {
    if (safe.test(command)) {
      return false;
    }
  }

  for (const pattern of injectionPatterns) {
    if (pattern.test(command)) {
      return true;
    }
  }

  return false;
}

/**
 * Sanitize command for safe logging (hide sensitive data)
 */
export function sanitizeForLog(command: string): string {
  return command
    .replace(/(-p|--password[=\s])\S+/gi, '$1***')
    .replace(/(api[_-]?key[=\s])\S+/gi, '$1***')
    .replace(/(token[=\s])\S+/gi, '$1***')
    .replace(/(secret[=\s])\S+/gi, '$1***');
}
