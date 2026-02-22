/**
 * Task Registry
 * Central registry for available tasks
 */

import type { Task, RiskLevel } from './types.js';

/**
 * Task metadata for listing
 */
export interface TaskMetadata {
  name: string;
  description: string;
  riskLevel: RiskLevel;
  category: string;
  hasRollback: boolean;
  hasPreview: boolean;
}

/**
 * Task Registry
 * Manages registration and retrieval of tasks
 */
class TaskRegistryImpl {
  private tasks: Map<string, Task> = new Map();
  private categories: Map<string, Set<string>> = new Map();

  /**
   * Register a task
   */
  register<TInput, TOutput>(task: Task<TInput, TOutput>, category: string = 'general'): void {
    if (this.tasks.has(task.name)) {
      throw new Error(`Task "${task.name}" is already registered`);
    }

    this.tasks.set(task.name, task as Task);

    // Add to category
    if (!this.categories.has(category)) {
      this.categories.set(category, new Set());
    }
    this.categories.get(category)!.add(task.name);
  }

  /**
   * Get a task by name
   */
  get<TInput = unknown, TOutput = unknown>(name: string): Task<TInput, TOutput> | undefined {
    return this.tasks.get(name) as Task<TInput, TOutput> | undefined;
  }

  /**
   * Check if a task exists
   */
  has(name: string): boolean {
    return this.tasks.has(name);
  }

  /**
   * List all task names
   */
  list(): string[] {
    return Array.from(this.tasks.keys());
  }

  /**
   * List tasks by category
   */
  listByCategory(category: string): string[] {
    return Array.from(this.categories.get(category) ?? []);
  }

  /**
   * List all categories
   */
  listCategories(): string[] {
    return Array.from(this.categories.keys());
  }

  /**
   * Get task metadata
   */
  getMetadata(name: string): TaskMetadata | undefined {
    const task = this.tasks.get(name);
    if (!task) return undefined;

    // Find category
    let taskCategory = 'general';
    for (const [category, tasks] of this.categories) {
      if (tasks.has(name)) {
        taskCategory = category;
        break;
      }
    }

    return {
      name: task.name,
      description: task.description,
      riskLevel: task.riskLevel,
      category: taskCategory,
      hasRollback: !!task.rollback,
      hasPreview: !!task.preview,
    };
  }

  /**
   * Get all tasks metadata
   */
  getAllMetadata(): TaskMetadata[] {
    return this.list().map(name => this.getMetadata(name)!);
  }

  /**
   * Filter tasks by risk level
   */
  filterByRisk(maxRisk: RiskLevel): Task[] {
    const riskOrder: RiskLevel[] = ['low', 'medium', 'high', 'critical'];
    const maxIndex = riskOrder.indexOf(maxRisk);

    return Array.from(this.tasks.values()).filter(task => {
      const taskIndex = riskOrder.indexOf(task.riskLevel);
      return taskIndex <= maxIndex;
    });
  }

  /**
   * Unregister a task
   */
  unregister(name: string): boolean {
    const existed = this.tasks.delete(name);

    // Remove from categories
    for (const tasks of this.categories.values()) {
      tasks.delete(name);
    }

    return existed;
  }

  /**
   * Clear all tasks
   */
  clear(): void {
    this.tasks.clear();
    this.categories.clear();
  }
}

// Singleton instance
export const taskRegistry = new TaskRegistryImpl();
