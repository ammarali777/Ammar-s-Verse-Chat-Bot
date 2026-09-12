'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Zap, Brain, Mic, FileText } from 'lucide-react';
import { useAppStore } from '@/store';
import { useChat } from '@/hooks/useChat';
import { useVoice } from '@/hooks/useVoice';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const FEATURE_CARDS = [
  { icon: Brain, title: 'Long-term Memory', desc: 'Remembers your preferences across sessions', color: 'text-plasma' },
  { icon: Mic, title: 'Voice Interaction', desc: 'Speak naturally, hear responses', color: 'text-danger' },
  { icon: FileText, title: 'Document Intelligence', desc: 'Upload PDFs and ask questions', color: 'text-spark' },
  { icon: Zap, title: 'Streaming Responses', desc: 'Real-time AI generation', color: 'text-ember' },
];

export function ChatWindow() {
  const { activeChatId, chats, createChat, setActiveChat, settings, memories, documents } = useAppStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const activeChat = chats.find(c => c.id === activeChatId) ?? null;
  const voice = useVoice();

  const { sendMessage, stopStreaming, isStreaming } = useChat({
    onResponse: (content) => {
      if (settings.voiceAutoPlay && settings.voiceEnabled) {
        voice.speak(content);
      }
    },
    onError: (err) => toast.error(err),
  });

  const handleSend = async (content: string) => {
    let chatId = activeChatId;
    if (!chatId) {
      chatId = createChat();
      setActiveChat(chatId);
      await new Promise(r => setTimeout(r, 50));
    }
    sendMessage(content, chatId);
  };

  const handleSpeak = (text: string, msgId: string) => {
    setSpeakingMsgId(msgId);
    voice.speak(text);
  };

  const handleStopSpeak = () => {
    voice.stopSpeaking();
    setSpeakingMsgId(null);
  };

  useEffect(() => {
    if (!voice.isSpeaking) setSpeakingMsgId(null);
  }, [voice.isSpeaking]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  const messages = activeChat?.messages ?? [];
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content || '';

  const getDayLabel = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleRegenerate = () => {
    if (isStreaming || !lastUserMessage) return;
    handleSend(lastUserMessage);
  };

  const quickSuggestions = useMemo(() => {
    const suggestions: string[] = [];

    if (!lastUserMessage) {
      suggestions.push('Show me a calm daily focus plan');
      suggestions.push('Summarize what you remember about me');
    } else if (/plan|strategy|roadmap|launch/i.test(lastUserMessage)) {
      suggestions.push('Turn this into a step-by-step roadmap');
      suggestions.push('Identify the top 3 risks and mitigations');
    } else if (/explain|learn|understand|teach/i.test(lastUserMessage)) {
      suggestions.push('Give me an intuitive analogy');
      suggestions.push('Summarize in 5 bullet points');
    } else if (/code|bug|error|stack|trace|typescript|react/i.test(lastUserMessage)) {
      suggestions.push('Suggest a clean fix and reasoning');
      suggestions.push('Generate a minimal reproducible example');
    } else {
      suggestions.push('Refine this into a clearer response');
      suggestions.push('Give me the most important next steps');
    }

    if (settings.ragEnabled && documents.some((d) => d.status === 'ready')) {
      suggestions.push('Search my documents for evidence');
    }

    if (settings.memoryEnabled && memories.length > 0) {
      suggestions.push('Recall what matters from past chats');
    }

    return suggestions.slice(0, 4);
  }, [lastUserMessage, settings.ragEnabled, settings.memoryEnabled, documents, memories]);

  return (
    <div className="flex-1 flex flex-col min-h-0 relative">
      <div className="flex-shrink-0 glass-heavy border-b border-border px-6 py-4 flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-plasma/20 to-pulse/20 border border-plasma/30 flex items-center justify-center plasma-glow">
              <Cpu size={18} className="text-plasma" />
            </div>
            <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-glow border border-abyss animate-pulse" />
          </div>
          <div>
            <p className="text-text-secondary text-xs uppercase tracking-[0.2em]">Here with you</p>
            <h2 className="text-text-primary text-sm font-semibold">
              {activeChat ? activeChat.title : "Ammar's Verse"}
            </h2>
          </div>
        </div>

        <div className="flex-1" />

        <div className="hidden md:flex items-center gap-2 text-xs text-text-ghost">
          <span className="px-2 py-1 rounded-full bg-surface/70 text-text-muted">
            Model {settings.model.split('/').pop()?.split(':')[0]}
          </span>
          <span className="px-2 py-1 rounded-full bg-surface/70 text-text-muted">
            Mood: {isStreaming ? 'Composing' : 'Listening'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-text-ghost">
          {settings.memoryEnabled && (
            <span className="flex items-center gap-1 bg-plasma/10 text-plasma px-2 py-1 rounded-full text-[11px]">
              <Brain size={10} /> Memory
            </span>
          )}
          {settings.ragEnabled && (
            <span className="flex items-center gap-1 bg-spark/10 text-spark px-2 py-1 rounded-full text-[11px]">
              <FileText size={10} /> RAG
            </span>
          )}
          <span className={cn(
            'flex items-center gap-1 px-2 py-1 rounded-full text-[11px]',
            isStreaming ? 'bg-ember/15 text-ember' : 'bg-surface/70 text-text-muted'
          )}>
            <Zap size={10} /> {isStreaming ? 'Thinking' : 'Available'}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <WelcomeScreen onSend={handleSend} />
        ) : (
          <div className="max-w-5xl mx-auto pb-6">
            <AnimatePresence initial={false}>
              {messages.map((msg, idx) => {
                const prev = messages[idx - 1];
                const newDay = !prev || getDayLabel(prev.timestamp) !== getDayLabel(msg.timestamp);
                return (
                  <div key={msg.id}>
                    {newDay && (
                      <div className="message-day">{getDayLabel(msg.timestamp)}</div>
                    )}
                    <MessageBubble
                      message={msg}
                      isLast={idx === messages.length - 1}
                      isStreaming={isStreaming && idx === messages.length - 1 && msg.role === 'assistant'}
                      onSpeak={(text) => handleSpeak(text, msg.id)}
                      onStop={handleStopSpeak}
                      onRegenerate={!isStreaming && msg.role === 'assistant' ? handleRegenerate : undefined}
                      isSpeaking={speakingMsgId === msg.id && voice.isSpeaking}
                    />
                  </div>
                );
              })}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="flex-shrink-0 max-w-5xl w-full mx-auto">
        {messages.length > 0 && quickSuggestions.length > 0 && (
          <div className="px-4 pb-2">
            <div className="flex flex-wrap gap-2">
              {quickSuggestions.map((suggestion) => (
                <motion.button
                  key={suggestion}
                  onClick={() => handleSend(suggestion)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="text-[11px] px-3 py-1.5 rounded-full glass border border-border text-text-secondary hover:text-glow hover:border-glow/40 transition-all"
                >
                  {suggestion}
                </motion.button>
              ))}
            </div>
          </div>
        )}
        <div className="px-4">
          <div className="glass-frost border border-border rounded-2xl px-4 py-2 flex items-center justify-between text-xs text-text-muted">
            <div className="flex items-center gap-2">
              <span className={cn(
                'inline-flex h-2.5 w-2.5 rounded-full',
                isStreaming ? 'bg-ember animate-pulse' : 'bg-glow animate-breathe'
              )} />
              <span>{isStreaming ? 'Composing a thoughtful reply' : 'Listening with care'}</span>
            </div>
            <span className="hidden sm:inline text-text-ghost">Tone: Warm · Empathic</span>
          </div>
        </div>
        <ChatInput
          onSend={handleSend}
          onStop={stopStreaming}
          isStreaming={isStreaming}
          disabled={false}
        />
      </div>
    </div>
  );
}

function WelcomeScreen({ onSend }: { onSend: (msg: string) => void }) {
  const { memories } = useAppStore();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const knownName = memories.find((m) => m.key.toLowerCase().includes('name'))?.value;
  const greetingName = knownName ? `, ${knownName}` : '';
  const STARTERS = [
    "What can you do for me today?",
    "Draft a product strategy for my startup",
    "Explain quantum computing like a story",
    "What do you remember about my preferences?",
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="text-center mb-10"
      >
        <div className="relative inline-block mb-6">
          <div className="w-24 h-24 rounded-[28px] bg-gradient-to-br from-plasma/20 to-pulse/20 border border-plasma/30 flex items-center justify-center plasma-glow">
            <Cpu size={42} className="text-plasma" />
          </div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
            className="absolute -inset-2 rounded-[30px] border border-plasma/15 border-dashed"
          />
        </div>
        <h2 className="font-display text-4xl font-bold plasma-text logo-pulse mb-3">
          AMMAR'S VERSE
        </h2>
        <p className="text-text-secondary text-base max-w-xl">
          {greeting}{greetingName}. I am here to help with calm focus, memory, and cinematic intelligence.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="grid grid-cols-2 gap-3 mb-10 max-w-2xl w-full"
      >
        {FEATURE_CARDS.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i + 0.3 }}
            className="glass border border-border rounded-2xl p-4 hover:border-plasma/30 transition-colors"
          >
            <card.icon size={20} className={cn('mb-2', card.color)} />
            <p className="text-text-primary text-xs font-medium mb-1">{card.title}</p>
            <p className="text-text-muted text-[11px] leading-relaxed">{card.desc}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="flex flex-wrap gap-2 justify-center max-w-2xl"
      >
        {STARTERS.map((s) => (
          <button
            key={s}
            onClick={() => onSend(s)}
            className="text-sm px-4 py-2 glass border border-border rounded-full text-text-secondary hover:text-plasma hover:border-plasma/30 transition-all hover:scale-105"
          >
            {s}
          </button>
        ))}
      </motion.div>
    </div>
  );
}
