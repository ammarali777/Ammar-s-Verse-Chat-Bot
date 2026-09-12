'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Brain, Volume2, FileText, Zap, Cpu,
  Trash2, Thermometer, User, Palette
} from 'lucide-react';
import { useAppStore } from '@/store';
import { MODELS, cn } from '@/lib/utils';

const PERSONALITIES = [
  { id: 'default', label: 'Balanced', desc: 'Helpful and thorough' },
  { id: 'concise', label: 'Concise', desc: 'Short, direct answers' },
  { id: 'detailed', label: 'Detailed', desc: 'Comprehensive explanations' },
  { id: 'creative', label: 'Creative', desc: 'Imaginative and vivid' },
  { id: 'technical', label: 'Technical', desc: 'Engineering-focused' },
];

export function SettingsPanel() {
  const { settingsOpen, setSettingsOpen, settings, updateSettings, memories, clearMemory } = useAppStore();

  if (!settingsOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-void/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={(e) => { if (e.target === e.currentTarget) setSettingsOpen(false); }}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ duration: 0.2 }}
          className="glass-heavy border border-border rounded-2xl w-full max-w-xl max-h-[85vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 glass-heavy z-10">
            <div>
              <h2 className="font-display text-sm font-bold plasma-text tracking-wider">SETTINGS</h2>
              <p className="text-text-muted text-xs mt-0.5">Shape your AI experience</p>
            </div>
            <button
              onClick={() => setSettingsOpen(false)}
              className="p-2 rounded-xl text-text-muted hover:text-text-secondary hover:bg-surface transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-6 space-y-8">
            {/* Model Selection */}
            <Section icon={Cpu} title="AI Model" subtitle="Choose your intelligence engine">
              <div className="space-y-2">
                {MODELS.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => updateSettings({ model: model.id })}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left',
                      settings.model === model.id
                        ? 'border-plasma/40 bg-plasma/8'
                        : 'border-border hover:border-border/80 hover:bg-surface/50'
                    )}
                  >
                    <div className={cn(
                      'w-2 h-2 rounded-full flex-shrink-0',
                      settings.model === model.id ? 'bg-plasma' : 'bg-text-ghost'
                    )} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-text-primary font-medium">{model.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-glow/15 text-glow font-medium">FREE</span>
                      </div>
                      <p className="text-xs text-text-muted truncate">{model.description}</p>
                    </div>
                    <span className="text-[11px] text-text-ghost flex-shrink-0">{model.provider}</span>
                  </button>
                ))}
              </div>
            </Section>

            {/* Temperature */}
            <Section icon={Thermometer} title="Temperature" subtitle="Controls response creativity">
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-text-muted">
                  <span>Precise</span>
                  <span className="text-plasma font-mono">{settings.temperature.toFixed(1)}</span>
                  <span>Creative</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={settings.temperature}
                  onChange={(e) => updateSettings({ temperature: parseFloat(e.target.value) })}
                  className="w-full accent-plasma"
                />
              </div>
            </Section>

            {/* AI Personality */}
            <Section icon={User} title="Personality" subtitle="AI communication style">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PERSONALITIES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => updateSettings({ personality: p.id as any })}
                    className={cn(
                      'flex flex-col items-start px-3 py-2.5 rounded-xl border transition-all text-left',
                      settings.personality === p.id
                        ? 'border-spark/40 bg-spark/8'
                        : 'border-border hover:border-border/80 hover:bg-surface/50'
                    )}
                  >
                    <span className={cn('text-xs font-medium', settings.personality === p.id ? 'text-spark' : 'text-text-primary')}>
                      {p.label}
                    </span>
                    <span className="text-[11px] text-text-muted mt-0.5">{p.desc}</span>
                  </button>
                ))}
              </div>
            </Section>

            {/* Toggles */}
            <Section icon={Zap} title="Features" subtitle="Enable or disable capabilities">
              <div className="space-y-3">
                {[
                  { key: 'voiceEnabled', icon: Volume2, label: 'Voice System', desc: 'Mic input & text-to-speech', color: 'text-danger' },
                  { key: 'voiceAutoPlay', icon: Volume2, label: 'Auto-play Voice', desc: 'Automatically read AI responses', color: 'text-danger' },
                  { key: 'memoryEnabled', icon: Brain, label: 'Long-term Memory', desc: 'Remember facts across conversations', color: 'text-plasma' },
                  { key: 'ragEnabled', icon: FileText, label: 'Document RAG', desc: 'Query from uploaded documents', color: 'text-spark' },
                  { key: 'streamingEnabled', icon: Zap, label: 'Streaming', desc: 'Real-time response generation', color: 'text-ember' },
                ].map(({ key, icon: Icon, label, desc, color }) => (
                  <div key={key} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <Icon size={16} className={color} />
                      <div>
                        <p className="text-sm text-text-primary">{label}</p>
                        <p className="text-xs text-text-muted">{desc}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => updateSettings({ [key]: !(settings as any)[key] })}
                      className={cn(
                        'relative w-11 h-6 rounded-full transition-colors duration-200',
                        (settings as any)[key] ? 'bg-plasma' : 'bg-muted'
                      )}
                    >
                      <span className={cn(
                        'absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200',
                        (settings as any)[key] ? 'translate-x-5' : 'translate-x-0'
                      )} />
                    </button>
                  </div>
                ))}
              </div>
            </Section>

            {/* Memory Management */}
            <Section icon={Brain} title="Memory Management" subtitle="Control what AI remembers">
              <div className="space-y-3">
                <div className="glass rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm text-text-primary font-medium">{memories.length} memories stored</p>
                      <p className="text-xs text-text-muted">Extracted from your conversations</p>
                    </div>
                    {memories.length > 0 && (
                      <button
                        onClick={() => {
                          if (confirm('Clear all memories? This cannot be undone.')) clearMemory();
                        }}
                        className="flex items-center gap-1.5 text-xs text-danger hover:text-danger/80 px-3 py-1.5 rounded-lg border border-danger/20 hover:bg-danger/10 transition-colors"
                      >
                        <Trash2 size={13} />
                        Clear All
                      </button>
                    )}
                  </div>

                  {memories.length > 0 ? (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {memories.slice(0, 10).map((mem) => (
                        <div key={mem.id} className="flex items-start gap-2 text-xs bg-surface/50 rounded-lg px-3 py-2">
                          <span className="text-plasma font-medium flex-shrink-0">{mem.key}:</span>
                          <span className="text-text-secondary">{mem.value}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-text-ghost text-center py-3">
                      No memories yet. Chat to build your AI memory.
                    </p>
                  )}
                </div>
              </div>
            </Section>

            {/* Experience */}
            <Section icon={Palette} title="Experience" subtitle="Personalize the interface">
              <div className="glass rounded-xl border border-border p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-primary font-medium">Reset intro experience</p>
                  <p className="text-xs text-text-muted">Show the cinematic landing screen again</p>
                </div>
                <button
                  onClick={() => {
                    try {
                      localStorage.removeItem('ammars-verse-landing-seen');
                      alert('Intro reset. Reload the page to see it again.');
                    } catch {}
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs text-text-secondary border border-border hover:border-glow/40 hover:text-text-primary transition-colors"
                >
                  Reset intro
                </button>
              </div>
            </Section>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function Section({
  icon: Icon, title, subtitle, children
}: {
  icon: any; title: string; subtitle: string; children: React.ReactNode
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Icon size={16} className="text-text-muted" />
        <div>
          <h3 className="text-sm text-text-primary font-medium">{title}</h3>
          <p className="text-xs text-text-muted">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
