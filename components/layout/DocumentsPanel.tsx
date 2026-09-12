'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, FileText, Upload, Trash2, CheckCircle, Loader2,
  AlertCircle, FileIcon, Book
} from 'lucide-react';
import { useAppStore } from '@/store';
import { useRAG } from '@/hooks/useRAG';
import { formatFileSize, cn } from '@/lib/utils';
import { toast } from 'sonner';

export function DocumentsPanel() {
  const { docsOpen, setDocsOpen, documents, settings } = useAppStore();
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadDocument, deleteDocument, validateFile } = useRAG();

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      const err = validateFile(file);
      if (err) { toast.error(err); continue; }
      toast.promise(uploadDocument(file), {
        loading: `Processing ${file.name}...`,
        success: `${file.name} ready!`,
        error: `Failed: ${file.name}`,
      });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  if (!docsOpen) return null;

  const readyDocs = documents.filter(d => d.status === 'ready');
  const processingDocs = documents.filter(d => d.status === 'processing');
  const errorDocs = documents.filter(d => d.status === 'error');

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-void/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={(e) => { if (e.target === e.currentTarget) setDocsOpen(false); }}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ duration: 0.2 }}
          className="glass-heavy border border-border rounded-2xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div>
              <h2 className="font-display text-sm font-bold text-spark tracking-wider">DOCUMENTS</h2>
              <p className="text-text-muted text-xs mt-0.5">
                Upload knowledge to expand context — {readyDocs.length} ready
              </p>
            </div>
            <button
              onClick={() => setDocsOpen(false)}
              className="p-2 rounded-xl text-text-muted hover:text-text-secondary hover:bg-surface transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* RAG status */}
          {!settings.ragEnabled && (
            <div className="mx-4 mt-4 px-4 py-2.5 bg-ember/10 border border-ember/20 rounded-xl flex items-center gap-2">
              <AlertCircle size={14} className="text-ember flex-shrink-0" />
              <p className="text-xs text-ember">RAG is disabled. Enable it in Settings to use documents.</p>
            </div>
          )}

          {/* Drop zone */}
          <div
            className={cn(
              'mx-4 mt-4 border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer',
              dragOver
                ? 'border-spark/60 bg-spark/8'
                : 'border-border hover:border-spark/40 hover:bg-surface/30'
            )}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              multiple
              accept=".pdf,.txt,.md,.docx,.json,.html,.ts,.js,.py,.csv"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <motion.div
              animate={dragOver ? { scale: 1.1 } : { scale: 1 }}
              className="flex flex-col items-center gap-3"
            >
              <div className={cn(
                'w-12 h-12 rounded-2xl flex items-center justify-center',
                dragOver ? 'bg-spark/20' : 'bg-surface'
              )}>
                <Upload size={22} className={dragOver ? 'text-spark' : 'text-text-muted'} />
              </div>
              <div>
                <p className="text-sm text-text-secondary font-medium">
                  {dragOver ? 'Drop to upload' : 'Drop files or click to upload'}
                </p>
                <p className="text-xs text-text-muted mt-1">
                  PDF, TXT, MD, DOCX, JSON — max 10MB each
                </p>
              </div>
            </motion.div>
          </div>

          {/* Document list */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
            {documents.length === 0 ? (
              <div className="text-center py-8">
                <Book size={32} className="text-text-ghost mx-auto mb-3" />
                <p className="text-text-muted text-sm">No documents yet</p>
                <p className="text-text-ghost text-xs mt-1">Upload files to ask questions about them</p>
              </div>
            ) : (
              <>
                {processingDocs.map(doc => (
                  <DocumentItem key={doc.id} doc={doc} onDelete={deleteDocument} />
                ))}
                {readyDocs.map(doc => (
                  <DocumentItem key={doc.id} doc={doc} onDelete={deleteDocument} />
                ))}
                {errorDocs.map(doc => (
                  <DocumentItem key={doc.id} doc={doc} onDelete={deleteDocument} />
                ))}
              </>
            )}
          </div>

          {/* Footer */}
          {documents.length > 0 && (
            <div className="px-4 py-3 border-t border-border">
              <p className="text-xs text-text-muted text-center">
                Ask about your documents in any conversation
              </p>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function DocumentItem({ doc, onDelete }: { doc: any; onDelete: (id: string) => void }) {
  const icons: Record<string, string> = {
    'application/pdf': '📄',
    'text/plain': '📝',
    'text/markdown': '📋',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '📃',
    'application/json': '📊',
  };

  const emoji = icons[doc.type] || '📁';

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-3 p-3 rounded-xl glass border border-border group"
    >
      <span className="text-xl flex-shrink-0">{emoji}</span>

      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-primary font-medium truncate">{doc.name}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-text-muted">{formatFileSize(doc.size)}</span>
          {doc.status === 'ready' && (
            <>
              <span className="text-text-ghost">·</span>
              <span className="text-xs text-text-muted">{doc.chunks} chunks</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {doc.status === 'processing' && (
          <Loader2 size={16} className="text-plasma animate-spin" />
        )}
        {doc.status === 'ready' && (
          <CheckCircle size={16} className="text-glow" />
        )}
        {doc.status === 'error' && (
          <AlertCircle size={16} className="text-danger" />
        )}

        <button
          onClick={() => onDelete(doc.id)}
          className="p-1.5 rounded-lg text-text-ghost hover:text-danger hover:bg-danger/10 transition-colors opacity-0 group-hover:opacity-100"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </motion.div>
  );
}
