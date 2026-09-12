import { NextRequest, NextResponse } from 'next/server';
import { buildSystemPrompt } from '@/lib/utils';
import { getEmbedding, vectorStore } from '@/lib/rag';

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';

// Rate limiting
const rateLimitMap = new Map<string, { count: number; reset: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const limit = rateLimitMap.get(ip);
  if (!limit || now > limit.reset) {
    rateLimitMap.set(ip, { count: 1, reset: now + 60000 });
    return true;
  }
  if (limit.count >= 30) return false;
  limit.count++;
  return true;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'unknown';

  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const {
      messages,
      model = 'openai/gpt-3.5-turbo',
      temperature = 0.7,
      memories = [],
      ragEnabled = false,
      personality = 'default',
      documentIds = [],
        intent,
        mood,
    } = body;

    // Build RAG context if enabled
    let ragContext = '';
    if (ragEnabled && messages.length > 0) {
      const lastUserMsg = [...messages].reverse().find((m: any) => m.role === 'user');
      if (lastUserMsg) {
        try {
          const queryEmbedding = await getEmbedding(lastUserMsg.content);
          const results = vectorStore.search(queryEmbedding, 4, documentIds.length > 0 ? documentIds : undefined);
          if (results.length > 0) {
            ragContext = results
              .map((r: any) => `[Source: ${r.documentName}]\n${r.chunk}`)
              .join('\n\n---\n\n');
          }
        } catch (e) {
          console.error('RAG error:', e);
        }
      }
    }

    const systemPrompt = buildSystemPrompt(personality, memories, ragContext, mood, intent);

    const apiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map((m: any) => ({ role: m.role, content: m.content })),
    ];

    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      // Demo streaming response if no API key
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          const demoText = generateDemoResponse(messages);
          for (const char of demoText) {
            await new Promise((r) => setTimeout(r, 12));
            const chunk = `data: ${JSON.stringify({ choices: [{ delta: { content: char } }] })}\n\n`;
            controller.enqueue(encoder.encode(chunk));
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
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

    // Call real API with proper error handling
    try {
      const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
          'X-Title': "Ammar's Verse",
        },
        body: JSON.stringify({
          model,
          messages: apiMessages,
          temperature,
          stream: true,
          max_tokens: 2048,
        }),
      });

      if (!res.ok) {
        const error = await res.text();
        console.error('OpenRouter error:', res.status, error);
        throw new Error(`API error: ${res.status}`);
      }

      return new Response(res.body, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    } catch (err) {
      console.error('Chat API error:', err);
      // Fallback to demo mode on error
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          const demoText = generateDemoResponse(messages);
          for (const char of demoText) {
            await new Promise((r) => setTimeout(r, 12));
            const chunk = `data: ${JSON.stringify({ choices: [{ delta: { content: char } }] })}\n\n`;
            controller.enqueue(encoder.encode(chunk));
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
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
  } catch (err) {
    console.error('Chat error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function generateDemoResponse(messages: any[]): string {
  const lastMsg = messages.filter((m) => m.role === 'user').pop()?.content || '';
  const lower = lastMsg.toLowerCase();

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return "Hello! I'm **Ammar's Verse** ✨ — your personal AI universe.\n\nI'm currently running in **demo mode** (no API key configured). Here's what I can do:\n\n- 💬 **Chat** — Intelligent conversations\n- 🎤 **Voice** — Speak and listen\n- 🧠 **Memory** — Remember across sessions\n- 📚 **RAG** — Answer from your documents\n\nAdd your free OpenRouter API key to `.env.local` to unlock full AI power!";
  }

  if (lower.includes('voice')) {
    return "🎤 **Voice System** is fully active!\n\n- Click the **microphone** button to speak\n- Your speech converts to text automatically\n- Toggle **auto-play** to hear my responses\n\nThe voice system uses your browser's built-in Web Speech API — no extra setup needed!";
  }

  if (lower.includes('code') || lower.includes('typescript') || lower.includes('javascript')) {
    return "Here's a TypeScript example:\n\n```typescript\ninterface AmmarsVerse {\n  chat: (message: string) => Promise<string>;\n  remember: (fact: string) => void;\n  search: (query: string) => Document[];\n}\n\nconst ai: AmmarsVerse = {\n  chat: async (msg) => `Processing: ${msg}`,\n  remember: (fact) => console.log(`Remembered: ${fact}`),\n  search: (q) => [] // RAG search here\n};\n```\n\nAdd your API key for real AI-powered code assistance!";
  }

  return `I received: *"${lastMsg.slice(0, 60)}${lastMsg.length > 60 ? '...' : ''}"*\n\n**Ammar's Verse** is in demo mode. To enable full AI:\n\n1. Visit [openrouter.ai](https://openrouter.ai) for a free key\n2. Add \`OPENROUTER_API_KEY=sk-or-...\` to \`.env.local\`\n3. Restart: \`npm run dev\`\n\nAll models shown are completely **free**! 🚀`;
}
