'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Mic, MicOff, Paperclip, Square, Zap,
  Loader2, X, FileText, ChevronDown
} from 'lucide-react';
import { useAppStore } from '@/store';
import { useVoice } from '@/hooks/useVoice';
import { useRAG } from '@/hooks/useRAG';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ChatInputProps {
  onSend: (message: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled?: boolean;
}

const PROMPT_TEMPLATES = [
  '✨ Explain like I\'m 5:',
  '🔧 Debug this:',
  '📝 Summarize:',
  '🚀 Improve this:',
  '💡 Give me ideas for:',
  '🎯 Help me plan:',
];

export function ChatInput({ onSend, onStop, isStreaming, disabled }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { settings } = useAppStore();
  const { uploadDocument, validateFile } = useRAG();

  const handleVoiceTranscript = useCallback((text: string) => {
    setInput(prev => {
      const newVal = prev ? `${prev} ${text}` : text;
      return newVal;
    });
    // Auto-send after voice input
    setTimeout(() => {
      if (text.trim()) {
        onSend(text.trim());
        setInput('');
      }
    }, 500);
  }, [onSend]);

  const voice = useVoice({
    onTranscript: handleVoiceTranscript,
  });

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px';
  }, [input]);

  const handleSend = () => {
    if (!input.trim() || isStreaming) return;
    onSend(input.trim());
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    for (const file of Array.from(files)) {
      const err = validateFile(file);
      if (err) { toast.error(err); continue; }
      toast.promise(uploadDocument(file), {
        loading: `Processing ${file.name}...`,
        success: `${file.name} ready for questions!`,
        error: `Failed to process ${file.name}`,
      });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileUpload(e.dataTransfer.files);
  };

  const applyTemplate = (template: string) => {
    setInput(template + ' ');
    setShowTemplates(false);
    textareaRef.current?.focus();
  };

  return (
    <div className="p-4">
      {/* Prompt templates */}
      <AnimatePresence>
        {showTemplates && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mb-3 flex flex-wrap gap-2"
          >
            {PROMPT_TEMPLATES.map((t) => (
              <button
                key={t}
                onClick={() => applyTemplate(t)}
                className="text-xs px-3 py-1.5 rounded-full glass border border-border text-text-secondary hover:text-plasma hover:border-plasma/30 transition-all hover:scale-[1.02]"
              >
                {t}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main input container */}
      <div
        className={cn(
          'relative glass-frost rounded-2xl border transition-all duration-200',
          dragOver ? 'border-plasma/60 bg-plasma/10' : 'border-border focus-within:border-plasma/40'
        )}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        {dragOver && (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-plasma/10 z-10">
            <div className="text-plasma text-sm font-medium flex items-center gap-2">
              <FileText size={18} />
              Drop files to upload
            </div>
          </div>
        )}

        {/* Voice transcript indicator */}
        {voice.isListening && (
          <div className="px-4 pt-3 flex items-center gap-2">
            <div className="flex gap-1">
              {[0, 1, 2, 3].map(i => (
                <motion.div
                  key={i}
                  className="w-1 bg-danger rounded-full"
                  animate={{ height: [8, 20, 8] }}
                  transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                />
              ))}
            </div>
            <span className="text-xs text-danger">Listening...</span>
            {voice.transcript && (
              <span className="text-xs text-text-muted italic truncate max-w-[200px]">
                "{voice.transcript}"
              </span>
            )}
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={voice.isListening ? 'Listening...' : "Message Ammar's Verse... (Shift+Enter for newline)"}
          disabled={disabled || voice.isListening}
          rows={1}
          className={cn(
            'w-full bg-transparent px-4 py-3.5 text-sm text-text-primary placeholder-text-ghost',
            'resize-none outline-none leading-relaxed',
            'disabled:opacity-50'
          )}
          style={{ fontFamily: 'var(--font-body)' }}
        />

        {/* Bottom toolbar */}
        <div className="flex items-center gap-2 px-3 pb-3">
          {/* Template picker */}
          <button
            onClick={() => setShowTemplates(!showTemplates)}
            className={cn(
              'p-2 rounded-xl transition-colors text-text-muted',
              showTemplates ? 'text-plasma bg-plasma/15' : 'hover:text-text-secondary hover:bg-surface'
            )}
            title="Prompt templates"
          >
            <Zap size={16} />
          </button>

          {/* File upload */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded-xl text-text-muted hover:text-text-secondary hover:bg-surface transition-colors"
            title="Upload document"
          >
            <Paperclip size={16} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            multiple
            accept=".pdf,.txt,.md,.docx,.json,.html,.ts,.js,.py,.csv"
            onChange={(e) => handleFileUpload(e.target.files)}
          />

          <div className="flex-1" />

          {/* Model indicator */}
          <span className="hidden sm:flex items-center gap-1.5 text-[11px] text-text-ghost bg-surface/60 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-glow animate-pulse" />
            {settings.model.split('/').pop()?.split(':')[0] || 'AI'}
          </span>

          {/* Voice button */}
          {voice.supported && settings.voiceEnabled && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={voice.toggleListening}
              className={cn(
                'relative p-2.5 rounded-xl transition-all duration-200',
                voice.isListening
                  ? 'bg-danger text-white'
                  : 'text-text-muted hover:text-text-secondary hover:bg-surface'
              )}
              title={voice.isListening ? 'Stop listening' : 'Start voice input'}
            >
              {voice.isListening && (
                <span className="absolute inset-0 rounded-xl bg-danger/40 voice-ripple" />
              )}
              {voice.isListening ? <MicOff size={17} /> : <Mic size={17} />}
            </motion.button>
          )}

          {/* Send / Stop button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={isStreaming ? onStop : handleSend}
            disabled={!isStreaming && (!input.trim() || disabled)}
            className={cn(
              'p-2.5 rounded-xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed',
              isStreaming
                ? 'bg-danger/20 text-danger hover:bg-danger/30 border border-danger/30'
                : input.trim()
                  ? 'bg-plasma text-void hover:bg-plasma/90'
                  : 'bg-surface text-text-ghost'
            )}
          >
            {isStreaming ? (
              <Square size={16} fill="currentColor" />
            ) : (
              <Send size={16} />
            )}
          </motion.button>
        </div>
      </div>

      <p className="text-center text-[10px] text-text-ghost mt-2">
        Ammar's Verse may produce inaccurate information. Verify important details.
      </p>
    </div>
  );
}
