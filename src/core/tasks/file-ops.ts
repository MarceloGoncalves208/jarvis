/**
 * File Operations
 * Simple file system operations for Jarvis
 */

import * as fs from 'fs/promises';
import * as path from 'path';

export interface FileInfo {
  name: string;
  path: string;
  isDirectory: boolean;
  size: number;
}

/**
 * Read file contents
 */
export async function readFile(filePath: string): Promise<string> {
  const absolutePath = path.resolve(filePath);
  return fs.readFile(absolutePath, 'utf-8');
}

/**
 * Write content to file
 */
export async function writeFile(filePath: string, content: string): Promise<void> {
  const absolutePath = path.resolve(filePath);
  const dir = path.dirname(absolutePath);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(absolutePath, content, 'utf-8');
}

/**
 * List directory contents
 */
export async function listDirectory(dirPath: string, pattern?: string): Promise<FileInfo[]> {
  const absolutePath = path.resolve(dirPath);
  const entries = await fs.readdir(absolutePath, { withFileTypes: true });

  const files: FileInfo[] = [];
  for (const entry of entries) {
    // Apply pattern filter if provided
    if (pattern) {
      const regex = new RegExp(pattern.replace(/\*/g, '.*').replace(/\?/g, '.'));
      if (!regex.test(entry.name)) continue;
    }

    const fullPath = path.join(absolutePath, entry.name);
    const stats = await fs.stat(fullPath);
    files.push({
      name: entry.name,
      path: fullPath,
      isDirectory: entry.isDirectory(),
      size: stats.size,
    });
  }

  return files;
}

/**
 * Check if path exists
 */
export async function exists(filePath: string): Promise<boolean> {
  try {
    await fs.access(path.resolve(filePath));
    return true;
  } catch {
    return false;
  }
}

/**
 * Create directory
 */
export async function createDirectory(dirPath: string): Promise<void> {
  await fs.mkdir(path.resolve(dirPath), { recursive: true });
}

/**
 * Delete file or directory
 */
export async function remove(filePath: string): Promise<void> {
  const absolutePath = path.resolve(filePath);
  const stats = await fs.stat(absolutePath);
  if (stats.isDirectory()) {
    await fs.rm(absolutePath, { recursive: true });
  } else {
    await fs.unlink(absolutePath);
  }
}

/**
 * Search match result
 */
export interface SearchMatch {
  file: string;
  line: number;
  content: string;
}

/**
 * Search for text in files
 */
export async function searchFiles(
  dirPath: string,
  pattern: string,
  maxResults: number = 50
): Promise<SearchMatch[]> {
  const absolutePath = path.resolve(dirPath);
  const matches: SearchMatch[] = [];
  const regex = new RegExp(pattern, 'i');

  async function searchDir(dir: string): Promise<void> {
    if (matches.length >= maxResults) return;

    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      if (matches.length >= maxResults) return;

      const fullPath = path.join(dir, entry.name);

      // Skip hidden and node_modules
      if (entry.name.startsWith('.') || entry.name === 'node_modules') {
        continue;
      }

      if (entry.isDirectory()) {
        await searchDir(fullPath);
      } else if (entry.isFile()) {
        // Only search text files
        const ext = path.extname(entry.name).toLowerCase();
        const textExts = ['.txt', '.md', '.js', '.ts', '.json', '.yaml', '.yml', '.html', '.css', '.py', '.go', '.rs'];

        if (textExts.includes(ext) || ext === '') {
          try {
            const content = await fs.readFile(fullPath, 'utf-8');
            const lines = content.split('\n');

            for (let i = 0; i < lines.length && matches.length < maxResults; i++) {
              if (regex.test(lines[i])) {
                matches.push({
                  file: fullPath,
                  line: i + 1,
                  content: lines[i].trim().slice(0, 200),
                });
              }
            }
          } catch {
            // Skip files that can't be read
          }
        }
      }
    }
  }

  await searchDir(absolutePath);
  return matches;
}
