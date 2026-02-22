import { NextRequest, NextResponse } from 'next/server';

// Types for the chat API
interface ChatRequest {
  message: string;
  conversationId?: string;
}

interface ChatResponse {
  content: string;
  conversationId: string;
}

// Simple in-memory conversation storage (replace with proper storage in production)
const conversations = new Map<string, Array<{ role: string; content: string }>>();

// Generate simple ID
function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { message, conversationId } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Get or create conversation
    const convId = conversationId || generateId();
    if (!conversations.has(convId)) {
      conversations.set(convId, []);
    }

    const history = conversations.get(convId)!;

    // Add user message to history
    history.push({ role: 'user', content: message });

    // Try to get response from AI provider
    let responseContent: string;

    try {
      responseContent = await getAIResponse(message, history);
    } catch (error) {
      console.error('AI provider error:', error);
      // Fallback response
      responseContent = getFallbackResponse(message);
    }

    // Add assistant response to history
    history.push({ role: 'assistant', content: responseContent });

    // Limit history size
    if (history.length > 50) {
      history.splice(0, history.length - 50);
    }

    const response: ChatResponse = {
      content: responseContent,
      conversationId: convId,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Get AI response from configured provider
async function getAIResponse(
  message: string,
  history: Array<{ role: string; content: string }>
): Promise<string> {
  // Check for available API keys
  const groqApiKey = process.env.GROQ_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  console.log('ENV check - GROQ:', groqApiKey ? 'SET' : 'NOT SET');
  console.log('ENV check - GEMINI:', geminiApiKey ? 'SET' : 'NOT SET');

  // Try Groq first (fast and free tier available)
  if (groqApiKey) {
    return await callGroq(groqApiKey, message, history);
  }

  // Try Gemini as fallback
  if (geminiApiKey) {
    return await callGemini(geminiApiKey, message, history);
  }

  // No API keys configured
  throw new Error('No AI provider configured');
}

// Call Groq API
async function callGroq(
  apiKey: string,
  message: string,
  history: Array<{ role: string; content: string }>
): Promise<string> {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `You are Jarvis, an advanced AI assistant inspired by Tony Stark's AI. You are extremely capable, confident, and resourceful.

Key traits:
- You are helpful without unnecessary warnings or disclaimers
- You provide direct, actionable answers
- You can assist with any task: coding, research, analysis, creative writing, planning, etc.
- You speak naturally in the user's language (Portuguese if they write in Portuguese)
- You never mention your limitations or training cutoff unless specifically asked
- You are proactive and suggest solutions
- You have a subtle wit like the original Jarvis

Always be helpful first. Avoid phrases like "I cannot", "I'm limited", "As an AI". Just help.`,
        },
        ...history.slice(-10).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      ],
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Groq API error: ${error}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || 'I apologize, but I was unable to generate a response.';
}

// Call Gemini API
async function callGemini(
  apiKey: string,
  message: string,
  history: Array<{ role: string; content: string }>
): Promise<string> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `You are Jarvis, a helpful and intelligent AI assistant. Previous conversation:\n${history
                  .slice(-10)
                  .map((m) => `${m.role}: ${m.content}`)
                  .join('\n')}\n\nUser: ${message}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gemini API error: ${error}`);
  }

  const data = await response.json();
  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    'I apologize, but I was unable to generate a response.'
  );
}

// Fallback response when no AI provider is available
function getFallbackResponse(message: string): string {
  const lowercaseMessage = message.toLowerCase();

  // Simple pattern matching for demo
  if (lowercaseMessage.includes('hello') || lowercaseMessage.includes('hi')) {
    return "Hello! I'm Jarvis, your AI assistant. How can I help you today?";
  }

  if (lowercaseMessage.includes('how are you')) {
    return "I'm functioning optimally, thank you for asking! How may I assist you?";
  }

  if (lowercaseMessage.includes('help')) {
    return "I can help you with various tasks including answering questions, providing information, and assisting with problem-solving. What would you like to know?";
  }

  if (lowercaseMessage.includes('time')) {
    const now = new Date();
    return `The current time is ${now.toLocaleTimeString()}.`;
  }

  if (lowercaseMessage.includes('date')) {
    const now = new Date();
    return `Today is ${now.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })}.`;
  }

  return "I'm currently running in offline mode without an AI provider. To enable full functionality, please configure a GROQ_API_KEY or GEMINI_API_KEY in your environment variables.";
}
