/**
 * Jarvis Configuration
 * Stores user settings like API keys
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

export interface JarvisConfig {
  provider: 'ollama' | 'groq' | 'gemini';
  groqApiKey?: string;
  geminiApiKey?: string;
  model?: string;
}

const CONFIG_DIR = path.join(os.homedir(), '.jarvis');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

const DEFAULT_CONFIG: JarvisConfig = {
  provider: 'ollama',
};

/**
 * Ensure config directory exists
 */
function ensureConfigDir(): void {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

/**
 * Load configuration
 */
export function loadConfig(): JarvisConfig {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
      return { ...DEFAULT_CONFIG, ...JSON.parse(data) };
    }
  } catch {
    // Return default on error
  }
  return DEFAULT_CONFIG;
}

/**
 * Save configuration
 */
export function saveConfig(config: JarvisConfig): void {
  ensureConfigDir();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

/**
 * Set a config value
 */
export function setConfigValue<K extends keyof JarvisConfig>(
  key: K,
  value: JarvisConfig[K]
): void {
  const config = loadConfig();
  config[key] = value;
  saveConfig(config);
}

/**
 * Get a config value
 */
export function getConfigValue<K extends keyof JarvisConfig>(
  key: K
): JarvisConfig[K] {
  const config = loadConfig();
  return config[key];
}

/**
 * Check if Groq is configured
 */
export function isGroqConfigured(): boolean {
  const config = loadConfig();
  return !!config.groqApiKey;
}

/**
 * Check if Gemini is configured
 */
export function isGeminiConfigured(): boolean {
  const config = loadConfig();
  return !!config.geminiApiKey;
}
