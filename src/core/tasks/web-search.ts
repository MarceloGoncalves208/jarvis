/**
 * Web Search Integration
 * Search the web using DuckDuckGo Instant Answer API
 */

import type { Task, TaskContext, TaskResult, ValidationResult } from './types.js';

/**
 * Search input
 */
export interface SearchInput {
  query: string;
  maxResults?: number;
}

/**
 * Search result
 */
export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  source: string;
}

/**
 * Search output
 */
export interface SearchOutput {
  query: string;
  results: SearchResult[];
  totalResults: number;
  cached: boolean;
}

/**
 * DuckDuckGo API response types
 */
interface DDGResponse {
  Abstract: string;
  AbstractSource: string;
  AbstractURL: string;
  Answer: string;
  AnswerType: string;
  Definition: string;
  DefinitionSource: string;
  DefinitionURL: string;
  Heading: string;
  Image: string;
  RelatedTopics: DDGRelatedTopic[];
  Results: DDGResult[];
}

interface DDGRelatedTopic {
  FirstURL?: string;
  Icon?: { URL: string };
  Result?: string;
  Text?: string;
  Topics?: DDGRelatedTopic[];
}

interface DDGResult {
  FirstURL: string;
  Icon: { URL: string };
  Result: string;
  Text: string;
}

/**
 * Search cache
 */
const searchCache = new Map<string, { results: SearchOutput; timestamp: number }>();
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

/**
 * Rate limiting
 */
let lastRequest = 0;
const MIN_INTERVAL = 1000; // 1 second between requests

/**
 * Extract text from HTML
 */
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}

/**
 * Parse DuckDuckGo response
 */
function parseResults(data: DDGResponse, maxResults: number): SearchResult[] {
  const results: SearchResult[] = [];

  // Add main abstract if present
  if (data.Abstract) {
    results.push({
      title: data.Heading || 'Result',
      url: data.AbstractURL,
      snippet: data.Abstract,
      source: data.AbstractSource || 'DuckDuckGo',
    });
  }

  // Add answer if present
  if (data.Answer) {
    results.push({
      title: 'Answer',
      url: '',
      snippet: data.Answer,
      source: data.AnswerType || 'DuckDuckGo',
    });
  }

  // Add definition if present
  if (data.Definition) {
    results.push({
      title: 'Definition',
      url: data.DefinitionURL,
      snippet: data.Definition,
      source: data.DefinitionSource || 'DuckDuckGo',
    });
  }

  // Add related topics
  for (const topic of data.RelatedTopics) {
    if (results.length >= maxResults) break;

    if (topic.Text && topic.FirstURL) {
      results.push({
        title: stripHtml(topic.Result || topic.Text).slice(0, 100),
        url: topic.FirstURL,
        snippet: topic.Text,
        source: 'DuckDuckGo',
      });
    }

    // Handle nested topics
    if (topic.Topics) {
      for (const subtopic of topic.Topics) {
        if (results.length >= maxResults) break;
        if (subtopic.Text && subtopic.FirstURL) {
          results.push({
            title: stripHtml(subtopic.Result || subtopic.Text).slice(0, 100),
            url: subtopic.FirstURL,
            snippet: subtopic.Text,
            source: 'DuckDuckGo',
          });
        }
      }
    }
  }

  // Add results
  for (const result of data.Results) {
    if (results.length >= maxResults) break;
    results.push({
      title: stripHtml(result.Result).slice(0, 100),
      url: result.FirstURL,
      snippet: result.Text,
      source: 'DuckDuckGo',
    });
  }

  return results.slice(0, maxResults);
}

/**
 * Search the web
 */
export async function webSearch(query: string, maxResults: number = 5): Promise<SearchOutput> {
  const cacheKey = `${query}:${maxResults}`;

  // Check cache
  const cached = searchCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return { ...cached.results, cached: true };
  }

  // Rate limiting
  const now = Date.now();
  const elapsed = now - lastRequest;
  if (elapsed < MIN_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, MIN_INTERVAL - elapsed));
  }
  lastRequest = Date.now();

  // Make request to DuckDuckGo API
  const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Jarvis/1.0 (Personal AI Assistant)',
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`Search failed: HTTP ${response.status}`);
  }

  const data = await response.json() as DDGResponse;
  const results = parseResults(data, maxResults);

  const output: SearchOutput = {
    query,
    results,
    totalResults: results.length,
    cached: false,
  };

  // Cache results
  searchCache.set(cacheKey, { results: output, timestamp: Date.now() });

  return output;
}

/**
 * Web Search Task
 */
export const webSearchTask: Task<SearchInput, SearchOutput> = {
  name: 'web.search',
  description: 'Search the web for information',
  riskLevel: 'low',

  async validate(input: SearchInput): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!input.query || input.query.trim() === '') {
      errors.push('Search query cannot be empty');
    }

    if (input.query && input.query.length > 500) {
      errors.push('Search query too long (max 500 characters)');
    }

    if (input.maxResults && (input.maxResults < 1 || input.maxResults > 20)) {
      warnings.push('maxResults should be between 1 and 20');
    }

    return { valid: errors.length === 0, errors, warnings };
  },

  async execute(input: SearchInput, context: TaskContext): Promise<TaskResult<SearchOutput>> {
    const startTime = Date.now();

    // Check network permission
    if (!context.permissions.allowNetworkAccess) {
      return {
        success: false,
        error: 'Network access is not permitted',
        duration: Date.now() - startTime,
        logs: [],
      };
    }

    try {
      const results = await webSearch(input.query, input.maxResults ?? 5);

      return {
        success: true,
        data: results,
        duration: Date.now() - startTime,
        logs: [
          {
            timestamp: new Date(),
            level: 'info',
            message: `Search "${input.query}" returned ${results.totalResults} results${results.cached ? ' (cached)' : ''}`,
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
            message: `Search failed: ${error}`,
          },
        ],
      };
    }
  },

  async preview(input: SearchInput): Promise<string> {
    return `Search the web for: "${input.query}"
Max results: ${input.maxResults ?? 5}
Source: DuckDuckGo Instant Answer API`;
  },
};

/**
 * Clear search cache
 */
export function clearSearchCache(): void {
  searchCache.clear();
}

/**
 * Get cache stats
 */
export function getSearchCacheStats(): { size: number; oldestAge: number } {
  let oldestTimestamp = Date.now();

  for (const entry of searchCache.values()) {
    if (entry.timestamp < oldestTimestamp) {
      oldestTimestamp = entry.timestamp;
    }
  }

  return {
    size: searchCache.size,
    oldestAge: Date.now() - oldestTimestamp,
  };
}
