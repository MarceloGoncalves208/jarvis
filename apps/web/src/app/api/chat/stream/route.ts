import { NextRequest } from 'next/server';

interface ChatRequest {
  message: string;
  history?: Array<{ role: string; content: string }>;
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { message, history = [] } = body;

    if (!message || typeof message !== 'string') {
      return new Response(JSON.stringify({ error: 'Message is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Check for available API keys
    const groqApiKey = process.env.GROQ_API_KEY;
    const geminiApiKey = process.env.GEMINI_API_KEY;

    // Try Groq first (supports streaming)
    if (groqApiKey) {
      return await streamGroq(groqApiKey, message, history);
    }

    // Fallback to non-streaming Gemini
    if (geminiApiKey) {
      return await streamGemini(geminiApiKey, message, history);
    }

    // No API keys - return fallback response as stream
    return createFallbackStream(message);
  } catch (error) {
    console.error('Stream API error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// Stream from Groq API
async function streamGroq(
  apiKey: string,
  message: string,
  history: Array<{ role: string; content: string }>
): Promise<Response> {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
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
        { role: 'user', content: message },
      ],
      temperature: 0.7,
      max_tokens: 1024,
      stream: true,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Groq API error: ${error}`);
  }

  // Transform the stream
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream({
    async start(controller) {
      const reader = response.body?.getReader();
      if (!reader) {
        controller.close();
        return;
      }

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n').filter((line) => line.trim() !== '');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                continue;
              }

              try {
                const json = JSON.parse(data);
                const content = json.choices?.[0]?.delta?.content || '';
                if (content) {
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
                  );
                }
              } catch {
                // Skip invalid JSON
              }
            }
          }
        }
      } finally {
        reader.releaseLock();
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}

// Stream from Gemini (simulated - Gemini requires different approach)
async function streamGemini(
  apiKey: string,
  message: string,
  history: Array<{ role: string; content: string }>
): Promise<Response> {
  // Gemini doesn't support streaming the same way, so we'll get the full response
  // and stream it word by word for better UX
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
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
                text: `You are Jarvis, a helpful AI assistant. Previous conversation:\n${history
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
  const fullContent =
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    'I apologize, but I was unable to generate a response.';

  // Stream the response word by word
  return createTextStream(fullContent);
}

// Create a text stream from a string (simulated streaming)
function createTextStream(text: string): Response {
  const encoder = new TextEncoder();
  const words = text.split(' ');
  let index = 0;

  const stream = new ReadableStream({
    async pull(controller) {
      if (index >= words.length) {
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
        return;
      }

      const word = words[index] + (index < words.length - 1 ? ' ' : '');
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: word })}\n\n`));
      index++;

      // Small delay to simulate typing
      await new Promise((resolve) => setTimeout(resolve, 30));
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}

// Fallback stream response
function createFallbackStream(message: string): Response {
  const lowercaseMessage = message.toLowerCase();
  let responseText =
    "I'm currently running in offline mode without an AI provider. To enable full functionality, please configure a GROQ_API_KEY or GEMINI_API_KEY in your environment variables.";

  if (lowercaseMessage.includes('hello') || lowercaseMessage.includes('hi')) {
    responseText = "Hello! I'm Jarvis, your AI assistant. How can I help you today?";
  } else if (lowercaseMessage.includes('help')) {
    responseText =
      'I can help you with various tasks including answering questions and providing information. What would you like to know?';
  }

  return createTextStream(responseText);
}
