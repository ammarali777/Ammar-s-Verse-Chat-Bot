'use client';

import { useState, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAppStore } from '@/store';
import type { Message } from '@/types';
import { sleep } from '@/lib/utils';

interface UseChatOptions {
  onResponse?: (content: string) => void;
  onError?: (err: string) => void;
}

export function useChat({ onResponse, onError }: UseChatOptions = {}) {
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const { addMessage, updateLastMessage, memories, settings, documents, getActiveChat } = useAppStore();

  const detectIntent = (text: string): string => {
    const lower = text.toLowerCase();
    if (/summarize|summary|tldr|recap/.test(lower)) return 'summarize';
    if (/plan|strategy|roadmap|milestone|launch/.test(lower)) return 'plan';
    if (/explain|teach|learn|understand|why/.test(lower)) return 'explain';
    if (/debug|error|issue|stack|trace|fix/.test(lower)) return 'debug';
    if (/write|draft|compose|generate|create/.test(lower)) return 'create';
    if (/analyze|compare|evaluate|assess/.test(lower)) return 'analyze';
    return 'assist';
  };

  const detectMood = (text: string): string => {
    const lower = text.toLowerCase();
    if (/urgent|asap|immediately|now/.test(lower)) return 'urgent';
    if (/frustrated|annoyed|angry|upset/.test(lower)) return 'frustrated';
    if (/anxious|worried|nervous|stressed/.test(lower)) return 'anxious';
    if (/excited|happy|thrilled|great news/.test(lower)) return 'excited';
    if (/calm|chill|relaxed/.test(lower)) return 'calm';
    return 'neutral';
  };

  const sendMessage = useCallback(
    async (content: string, chatId: string) => {
      if (!content.trim() || isStreaming) return;

      // Add user message
      const userMsg: Message = {
        id: uuidv4(),
        role: 'user',
        content: content.trim(),
        timestamp: Date.now(),
      };
      addMessage(chatId, userMsg);

      // Add placeholder assistant message
      const assistantMsg: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      };
      addMessage(chatId, assistantMsg);

      setIsStreaming(true);
      abortRef.current = new AbortController();

      try {
        const chat = getActiveChat();
        const recentMessages = chat?.messages
          .filter((m) => m.role !== 'system')
          .slice(-20)
          .map((m) => ({ role: m.role, content: m.content })) || [];

        // Add current user message if not already in history
        const messagesForAPI = recentMessages.some((m) => m.content === content)
          ? recentMessages
          : [...recentMessages.slice(0, -1), { role: 'user' as const, content }];

        const readyDocs = documents.filter((d) => d.status === 'ready').map((d) => d.id);

        const intent = detectIntent(content);
        const mood = detectMood(content);

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: messagesForAPI,
            model: settings.model,
            temperature: settings.temperature,
            memories: settings.memoryEnabled ? memories.map((m) => ({ key: m.key, value: m.value })) : [],
            ragEnabled: settings.ragEnabled && readyDocs.length > 0,
            documentIds: readyDocs,
            personality: settings.personality,
            intent,
            mood,
          }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) {
          throw new Error(`Request failed: ${res.status}`);
        }

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) throw new Error('No response body');

        await sleep(280 + Math.random() * 320);

        let accumulated = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n').filter((l) => l.startsWith('data: '));

          for (const line of lines) {
            const data = line.slice(6);
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data);
              const text = parsed.choices?.[0]?.delta?.content || '';
              if (text) {
                accumulated += text;
                updateLastMessage(chatId, accumulated);

                if (/[.!?]\s*$/.test(text) && Math.random() < 0.3) {
                  await sleep(140 + Math.random() * 160);
                }
              }
            } catch {}
          }
        }

        onResponse?.(accumulated);

        // Extract memories after conversation if memory is enabled
        if (settings.memoryEnabled && accumulated) {
          extractMemories(messagesForAPI, accumulated);
        }
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        const errMsg = err.message || 'Something went wrong';
        onError?.(errMsg);
        updateLastMessage(chatId, `⚠️ Error: ${errMsg}`);
      } finally {
        setIsStreaming(false);
      }
    },
    [isStreaming, addMessage, updateLastMessage, memories, settings, documents, getActiveChat, onResponse, onError]
  );

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  const extractMemories = useCallback(async (messages: any[], lastResponse: string) => {
    try {
      const res = await fetch('/api/memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, { role: 'assistant', content: lastResponse }],
        }),
      });

      if (!res.ok) return;

      const { memories: extracted } = await res.json();
      const { addMemory, memories: existing } = useAppStore.getState();

      for (const mem of extracted) {
        const exists = existing.some(
          (e) => e.key.toLowerCase() === mem.key?.toLowerCase()
        );
        if (!exists && mem.key && mem.value) {
          addMemory({
            key: mem.key,
            value: mem.value,
            category: mem.category || 'fact',
          });
        }
      }
    } catch {}
  }, []);

  return { sendMessage, stopStreaming, isStreaming };
}
