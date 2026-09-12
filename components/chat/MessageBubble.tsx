'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check, Volume2, VolumeX, User, Cpu } from 'lucide-react';
import type { Message } from '@/types';
import { cn } from '@/lib/utils';

interface MessageBubbleProps {
  message: Message;
  onSpeak?: (text: string) => void;
  onStop?: () => void;
  onRegenerate?: () => void;
  isSpeaking?: boolean;
  isLast?: boolean;
  isStreaming?: boolean;
}

export function MessageBubble({ message, onSpeak, onStop, onRegenerate, isSpeaking, isLast, isStreaming }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const [reaction, setReaction] = useState<'up' | 'down' | null>(null);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVoice = () => {
    if (isSpeaking) {
      onStop?.();
    } else {
      onSpeak?.(message.content);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn('group flex gap-3 px-4 py-3', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      {/* Avatar */}
      <div className={cn(
        'flex-shrink-0 w-9 h-9 rounded-2xl flex items-center justify-center',
        isUser
          ? 'bg-gradient-to-br from-ion/30 to-pulse/30 border border-ion/40'
          : 'bg-gradient-to-br from-plasma/20 to-spark/20 border border-plasma/40'
      )}>
        {isUser
          ? <User size={14} className="text-ion" />
          : <Cpu size={14} className="text-plasma" />
        }
      </div>

      {/* Content */}
      <div className={cn('flex-1 max-w-[85%]', isUser ? 'flex flex-col items-end' : 'flex flex-col items-start')}>
        <div className={cn(
          'rounded-2xl px-4 py-3 relative shadow-[0_10px_30px_rgba(6,10,18,0.3)]',
          isUser ? 'user-bubble rounded-tr-sm' : 'assistant-bubble rounded-tl-sm',
          isStreaming && !isUser ? 'assistant-streaming' : null
        )}>
          {message.content === '' && isLast ? (
            <ThinkingSequence />
          ) : (
            <div className={cn('prose-verse text-sm', isStreaming ? 'streaming-text' : null)}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    const inline = !match;
                    if (inline) {
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    }
                    return (
                      <CodeBlock
                        language={match[1]}
                        code={String(children).replace(/\n$/, '')}
                      />
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
              {isStreaming && !isUser && (
                <div className="mt-2 flex items-center gap-2 text-[11px] text-text-muted thinking-whisper">
                  <span className="w-2 h-2 rounded-full bg-plasma/60 animate-pulse" />
                  <span>Refining response and tone...</span>
                </div>
              )}
              {isStreaming && !isUser && <span className="streaming-caret" aria-hidden />}
            </div>
          )}

          {/* Sources */}
          {message.sources && message.sources.length > 0 && (
            <div className="mt-3 pt-3 border-t border-border">
              <p className="text-[10px] text-text-muted uppercase tracking-widest mb-2 font-display">Sources</p>
              <div className="space-y-1">
                {message.sources.map((src, i) => (
                  <div key={i} className="text-xs text-text-muted bg-surface/50 rounded-lg px-2 py-1.5">
                    <span className="text-plasma font-medium">{src.documentName}</span>
                    <span className="text-text-ghost ml-2">·</span>
                    <span className="ml-2">{src.chunk?.slice(0, 80)}...</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        {message.content && message.content !== '' && (
          <div className={cn(
            'flex items-center gap-1 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity',
            isUser ? 'flex-row-reverse' : 'flex-row'
          )}>
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-text-muted hover:text-text-secondary hover:bg-surface transition-all hover:scale-[1.03]"
            >
              {copied ? <Check size={11} className="text-glow" /> : <Copy size={11} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            {!isUser && onSpeak && (
              <button
                onClick={handleVoice}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-text-muted hover:text-text-secondary hover:bg-surface transition-all hover:scale-[1.03]"
              >
                {isSpeaking ? <VolumeX size={11} className="text-plasma" /> : <Volume2 size={11} />}
                {isSpeaking ? 'Stop' : 'Listen'}
              </button>
            )}
            {!isUser && onRegenerate && (
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-text-muted hover:text-text-secondary hover:bg-surface transition-all hover:scale-[1.03]"
              >
                Regenerate
              </button>
            )}
            {!isUser && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setReaction(reaction === 'up' ? null : 'up')}
                  className={cn(
                    'reaction-chip',
                    reaction === 'up' ? 'reaction-chip-active' : null
                  )}
                >
                  👍
                </button>
                <button
                  onClick={() => setReaction(reaction === 'down' ? null : 'down')}
                  className={cn(
                    'reaction-chip',
                    reaction === 'down' ? 'reaction-chip-active' : null
                  )}
                >
                  👎
                </button>
              </div>
            )}
            <span className="text-[10px] text-text-ghost px-1">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function ThinkingSequence() {
  return (
    <div className="space-y-3 min-w-[240px]">
      <TypingIndicator />
      <div className="space-y-2">
        <div className="thinking-line" style={{ width: '75%' }} />
        <div className="thinking-line" style={{ width: '62%' }} />
        <div className="thinking-line" style={{ width: '48%' }} />
      </div>
      <p className="text-[11px] text-text-muted">Synthesizing context and memory...</p>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-1">
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full bg-plasma"
          animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </div>
  );
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group/code my-2 rounded-xl overflow-hidden border border-border">
      <div className="flex items-center justify-between px-4 py-2 bg-abyss border-b border-border">
        <span className="text-[11px] font-mono text-plasma uppercase tracking-wider">{language}</span>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 text-[11px] text-text-muted hover:text-text-secondary transition-colors"
        >
          {copied ? <Check size={12} className="text-glow" /> : <Copy size={12} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        style={oneDark}
        language={language}
        PreTag="div"
        customStyle={{
          margin: 0,
          background: 'rgba(6, 13, 26, 0.95)',
          padding: '1rem',
          fontSize: '0.8125rem',
          lineHeight: '1.6',
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
