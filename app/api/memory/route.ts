import { NextRequest, NextResponse } from 'next/server';

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    if (!messages || messages.length < 2) {
      return NextResponse.json({ memories: [] });
    }

    const conversationText = messages
      .filter((m: any) => m.role !== 'system')
      .slice(-10)
      .map((m: any) => `${m.role}: ${m.content}`)
      .join('\n');

    const extractionPrompt = `Extract key facts about the user from this conversation that are worth remembering for future conversations.

Focus on: name, profession, preferences, goals, technical stack, communication style, location, interests.

Return ONLY a valid JSON array of objects with this exact format:
[{"key": "user's name", "value": "Alice", "category": "fact"}]

Categories: fact, preference, context, goal

Conversation:
${conversationText}

Rules:
- Return empty array [] if nothing significant to remember
- Maximum 5 memories
- Be specific and useful
- ONLY return the JSON array, no other text`;

    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ memories: [] });
    }

    const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': "Ammar's Verse",
      },
      body: JSON.stringify({
        model: 'openai/gpt-3.5-turbo',
        messages: [{ role: 'user', content: extractionPrompt }],
        temperature: 0.1,
        max_tokens: 512,
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ memories: [] });
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || '[]';

    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      const memories = JSON.parse(jsonMatch ? jsonMatch[0] : content);
      return NextResponse.json({ memories: Array.isArray(memories) ? memories : [] });
    } catch {
      return NextResponse.json({ memories: [] });
    }
  } catch (err) {
    console.error('Memory extraction error:', err);
    return NextResponse.json({ memories: [] });
  }
}
