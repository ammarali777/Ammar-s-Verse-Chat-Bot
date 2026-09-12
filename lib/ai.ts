const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';

export interface ChatRequest {
  model: string;
  messages: Array<{ role: string; content: string }>;
  temperature?: number;
  stream?: boolean;
  max_tokens?: number;
}

export async function streamChat(
  request: ChatRequest,
  onChunk: (text: string) => void,
  onDone: () => void,
  onError: (err: Error) => void
) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    // Demo mode — simulate streaming response
    const demoResponse = generateDemoResponse(request.messages);
    for (const char of demoResponse) {
      await new Promise((r) => setTimeout(r, 15));
      onChunk(char);
    }
    onDone();
    return;
  }

  try {
    const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': "Ammar's Verse",
      },
      body: JSON.stringify({ ...request, stream: true }),
    });

    if (!res.ok) {
      throw new Error(`API error: ${res.status}`);
    }

    const reader = res.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) throw new Error('No reader');

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter((l) => l.startsWith('data: '));

      for (const line of lines) {
        const data = line.slice(6);
        if (data === '[DONE]') {
          onDone();
          return;
        }
        try {
          const parsed = JSON.parse(data);
          const text = parsed.choices?.[0]?.delta?.content || '';
          if (text) onChunk(text);
        } catch {}
      }
    }

    onDone();
  } catch (err) {
    onError(err instanceof Error ? err : new Error(String(err)));
  }
}

function generateDemoResponse(messages: Array<{ role: string; content: string }>): string {
  const lastMsg = messages.filter((m) => m.role === 'user').pop()?.content || '';
  const lower = lastMsg.toLowerCase();

  if (lower.includes('hello') || lower.includes('hi')) {
    return "Hello! I'm **Ammar's Verse** — your personal AI universe. I'm running in demo mode right now. Add your OpenRouter API key in the `.env` file to unlock full AI power.\n\nHow can I help you today?";
  }

  if (lower.includes('code') || lower.includes('function')) {
    return "Here's an example function:\n\n```typescript\nfunction greet(name: string): string {\n  return `Hello, ${name}! Welcome to Ammar's Verse.`;\n}\n\nconsole.log(greet('World'));\n```\n\nThis is demo mode. Add your API key for real AI responses!";
  }

  if (lower.includes('memory')) {
    return "The **Memory System** in Ammar's Verse works like this:\n\n1. 🧠 I extract key facts from our conversations\n2. 💾 Store them persistently in your browser\n3. 🔄 Inject them into future conversations\n\nThis way, I remember your preferences, name, and important context across sessions!";
  }

  if (lower.includes('rag') || lower.includes('document')) {
    return "The **RAG System** (Retrieval Augmented Generation) allows you to:\n\n- 📄 Upload PDFs and text files\n- 🔍 Ask questions about your documents\n- 🎯 Get precise, sourced answers\n\nUpload a document using the 📎 button to get started!";
  }

  return `I received your message: *"${lastMsg.slice(0, 80)}${lastMsg.length > 80 ? '...' : ''}"*\n\n**Ammar's Verse** is running in demo mode. To unlock full AI capabilities:\n\n1. Get a free API key from [openrouter.ai](https://openrouter.ai)\n2. Add it to your \`.env.local\` file as \`OPENROUTER_API_KEY=your_key\`\n3. Restart the server\n\nAll free models are supported! 🚀`;
}
