/**
 * Conversation Memory
 * Manages conversation history and context
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { type ChatMessage } from '../ai/types.js';

const JARVIS_DIR = path.join(os.homedir(), '.jarvis');
const CONVERSATIONS_DIR = path.join(JARVIS_DIR, 'conversations');
const CURRENT_CONVERSATION = path.join(CONVERSATIONS_DIR, 'current.json');

// Default max messages to keep in memory
const DEFAULT_MAX_MESSAGES = 20;

export interface Conversation {
  id: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

/**
 * Conversation Memory Manager
 */
export class ConversationMemory {
  private messages: ChatMessage[] = [];
  private maxMessages: number;
  private conversationId: string;
  private createdAt: number;

  constructor(maxMessages: number = DEFAULT_MAX_MESSAGES) {
    this.maxMessages = maxMessages;
    this.conversationId = this.generateId();
    this.createdAt = Date.now();
    this.ensureDirectories();
  }

  /**
   * Generate unique conversation ID
   */
  private generateId(): string {
    return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Ensure directories exist
   */
  private ensureDirectories(): void {
    if (!fs.existsSync(JARVIS_DIR)) {
      fs.mkdirSync(JARVIS_DIR, { recursive: true });
    }
    if (!fs.existsSync(CONVERSATIONS_DIR)) {
      fs.mkdirSync(CONVERSATIONS_DIR, { recursive: true });
    }
  }

  /**
   * Add a message to the conversation
   */
  add(message: ChatMessage): void {
    this.messages.push(message);
    this.trim();
    this.save();
  }

  /**
   * Add user and assistant messages at once
   */
  addExchange(userMessage: string, assistantMessage: string): void {
    this.messages.push({ role: 'user', content: userMessage });
    this.messages.push({ role: 'assistant', content: assistantMessage });
    this.trim();
    this.save();
  }

  /**
   * Get all messages
   */
  getMessages(): ChatMessage[] {
    return [...this.messages];
  }

  /**
   * Get message count
   */
  get length(): number {
    return this.messages.length;
  }

  /**
   * Clear all messages
   */
  clear(): void {
    this.messages = [];
    this.conversationId = this.generateId();
    this.createdAt = Date.now();
    this.save();
  }

  /**
   * Trim old messages to stay within limit
   * Keeps the most recent messages
   */
  private trim(): void {
    if (this.messages.length > this.maxMessages) {
      // Keep the last maxMessages messages
      this.messages = this.messages.slice(-this.maxMessages);
    }
  }

  /**
   * Save conversation to file
   */
  private save(): void {
    const conversation: Conversation = {
      id: this.conversationId,
      messages: this.messages,
      createdAt: this.createdAt,
      updatedAt: Date.now(),
    };

    try {
      fs.writeFileSync(CURRENT_CONVERSATION, JSON.stringify(conversation, null, 2));
    } catch (error) {
      // Silently fail - don't interrupt user experience
      console.error('Failed to save conversation:', error);
    }
  }

  /**
   * Load last conversation from file
   */
  load(): boolean {
    try {
      if (fs.existsSync(CURRENT_CONVERSATION)) {
        const data = fs.readFileSync(CURRENT_CONVERSATION, 'utf-8');
        const conversation: Conversation = JSON.parse(data);

        this.conversationId = conversation.id;
        this.messages = conversation.messages;
        this.createdAt = conversation.createdAt;
        return true;
      }
    } catch (error) {
      // Silently fail - start fresh
    }
    return false;
  }

  /**
   * Check if there's a previous conversation
   */
  hasPreviousConversation(): boolean {
    return fs.existsSync(CURRENT_CONVERSATION);
  }

  /**
   * Get conversation summary
   */
  getSummary(): { messageCount: number; lastUpdated: Date | null } {
    try {
      if (fs.existsSync(CURRENT_CONVERSATION)) {
        const data = fs.readFileSync(CURRENT_CONVERSATION, 'utf-8');
        const conversation: Conversation = JSON.parse(data);
        return {
          messageCount: conversation.messages.length,
          lastUpdated: new Date(conversation.updatedAt),
        };
      }
    } catch {
      // Ignore errors
    }
    return { messageCount: 0, lastUpdated: null };
  }
}

/**
 * Global conversation memory instance
 */
export const conversationMemory = new ConversationMemory();
