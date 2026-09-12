import { NextRequest, NextResponse } from 'next/server';

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';

// List of models to test
const MODELS_TO_TEST = [
  'mistralai/mistral-7b-instruct',
  'nousresearch/nous-hermes-2-mixtral-8x7b-dpo',
  'meta-llama/llama-2-13b-chat',
  'cognitivecomputations/dolphin-mixtral-8x7b',
  'mistralai/mistral-tiny',
  'openai/gpt-3.5-turbo',
];

export async function GET(req: NextRequest) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: 'No API key found' }, { status: 400 });
  }

  const results: any = {};

  for (const model of MODELS_TO_TEST) {
    try {
      const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
          'X-Title': "Ammar's Verse - Test",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: 'Hello' }],
          temperature: 0.7,
          max_tokens: 100,
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (res.ok) {
        const data = await res.json();
        results[model] = {
          status: 'SUCCESS',
          message: data.choices?.[0]?.message?.content?.slice(0, 50) || 'OK',
        };
      } else {
        const error = await res.text();
        results[model] = {
          status: 'FAILED',
          error: error.slice(0, 100),
          code: res.status,
        };
      }
    } catch (err: any) {
      results[model] = {
        status: 'ERROR',
        error: err.message?.slice(0, 100) || String(err).slice(0, 100),
      };
    }
  }

  return NextResponse.json(results, { status: 200 });
}
