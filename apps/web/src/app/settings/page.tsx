'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useConversationStore } from '@/stores/conversation';

interface Settings {
  provider: 'groq' | 'gemini' | 'ollama';
  theme: 'dark' | 'light' | 'system';
  voiceEnabled: boolean;
  soundEnabled: boolean;
}

const defaultSettings: Settings = {
  provider: 'groq',
  theme: 'dark',
  voiceEnabled: false,
  soundEnabled: true,
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [saved, setSaved] = useState(false);
  const { clearMessages } = useConversationStore();

  // Load settings from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('jarvis-settings');
    if (stored) {
      try {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) });
      } catch {
        // Use defaults
      }
    }
  }, []);

  // Save settings
  const saveSettings = () => {
    localStorage.setItem('jarvis-settings', JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  // Clear conversation history
  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear all conversation history?')) {
      clearMessages();
    }
  };

  return (
    <div className="flex-1 p-6 max-w-2xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/"
          className="p-2 hover:bg-jarvis-bgLight rounded-lg transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </Link>
        <h1 className="text-2xl font-semibold text-jarvis-core">Settings</h1>
      </div>

      {/* Settings Form */}
      <div className="space-y-8">
        {/* AI Provider */}
        <section className="space-y-4">
          <h2 className="text-lg font-medium text-white">AI Provider</h2>
          <div className="space-y-3">
            {(['groq', 'gemini', 'ollama'] as const).map((provider) => (
              <label
                key={provider}
                className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                  settings.provider === provider
                    ? 'border-jarvis-core bg-jarvis-core/10'
                    : 'border-jarvis-ring/20 hover:border-jarvis-ring/40'
                }`}
              >
                <input
                  type="radio"
                  name="provider"
                  value={provider}
                  checked={settings.provider === provider}
                  onChange={(e) =>
                    setSettings({ ...settings, provider: e.target.value as Settings['provider'] })
                  }
                  className="w-4 h-4 accent-jarvis-core"
                />
                <div>
                  <p className="font-medium capitalize">{provider}</p>
                  <p className="text-sm text-jarvis-ring/60">
                    {provider === 'groq' && 'Fast inference with Llama models'}
                    {provider === 'gemini' && 'Google Gemini Flash'}
                    {provider === 'ollama' && 'Local AI models'}
                  </p>
                </div>
              </label>
            ))}
          </div>
          <p className="text-sm text-jarvis-ring/60">
            Note: API keys are configured via environment variables for security.
          </p>
        </section>

        {/* Theme */}
        <section className="space-y-4">
          <h2 className="text-lg font-medium text-white">Theme</h2>
          <div className="flex gap-3">
            {(['dark', 'light', 'system'] as const).map((theme) => (
              <button
                key={theme}
                onClick={() => setSettings({ ...settings, theme })}
                className={`flex-1 p-3 rounded-lg border transition-colors capitalize ${
                  settings.theme === theme
                    ? 'border-jarvis-core bg-jarvis-core/10 text-jarvis-core'
                    : 'border-jarvis-ring/20 hover:border-jarvis-ring/40'
                }`}
              >
                {theme}
              </button>
            ))}
          </div>
        </section>

        {/* Voice & Sound */}
        <section className="space-y-4">
          <h2 className="text-lg font-medium text-white">Voice & Sound</h2>
          <div className="space-y-3">
            <label className="flex items-center justify-between p-4 rounded-lg border border-jarvis-ring/20">
              <div>
                <p className="font-medium">Voice Input</p>
                <p className="text-sm text-jarvis-ring/60">Use microphone for input</p>
              </div>
              <input
                type="checkbox"
                checked={settings.voiceEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, voiceEnabled: e.target.checked })
                }
                className="w-5 h-5 accent-jarvis-core"
              />
            </label>
            <label className="flex items-center justify-between p-4 rounded-lg border border-jarvis-ring/20">
              <div>
                <p className="font-medium">Sound Effects</p>
                <p className="text-sm text-jarvis-ring/60">Play sounds for notifications</p>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, soundEnabled: e.target.checked })
                }
                className="w-5 h-5 accent-jarvis-core"
              />
            </label>
          </div>
        </section>

        {/* Data */}
        <section className="space-y-4">
          <h2 className="text-lg font-medium text-white">Data</h2>
          <button
            onClick={handleClearHistory}
            className="w-full p-4 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
          >
            Clear Conversation History
          </button>
        </section>

        {/* Save Button */}
        <div className="pt-4">
          <button
            onClick={saveSettings}
            className={`w-full p-4 rounded-lg font-medium transition-colors ${
              saved
                ? 'bg-green-500 text-white'
                : 'bg-jarvis-core text-jarvis-bg hover:bg-jarvis-active'
            }`}
          >
            {saved ? '✓ Saved' : 'Save Settings'}
          </button>
        </div>

        {/* Version */}
        <div className="text-center text-sm text-jarvis-ring/40 pt-4">
          Jarvis v0.1.0
        </div>
      </div>
    </div>
  );
}
