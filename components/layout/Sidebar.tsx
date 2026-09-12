'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, MessageSquare, Trash2, Edit3, Check, X,
  Settings, FileText, Brain, ChevronLeft, ChevronRight,
  Download, Cpu, Search
} from 'lucide-react';
import { useAppStore } from '@/store';
import { formatDate, cn } from '@/lib/utils';

export function Sidebar() {
  const {
    chats, activeChatId, sidebarOpen,
    createChat, deleteChat, renameChat, setActiveChat,
    setSidebarOpen, setSettingsOpen, setDocsOpen,
    memories, documents
  } = useAppStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const handleCreate = () => {
    const id = createChat();
    setActiveChat(id);
  };

  const startEdit = (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditTitle(title);
  };

  const confirmEdit = (id: string) => {
    if (editTitle.trim()) renameChat(id, editTitle.trim());
    setEditingId(null);
  };

  const exportChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return;
    const data = JSON.stringify(chat, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chat.title.slice(0, 30)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredChats = chats.filter((c) => {
    if (!search.trim()) return true;
    const lastMsg = c.messages[c.messages.length - 1]?.content || '';
    const query = search.toLowerCase();
    return c.title.toLowerCase().includes(query) || lastMsg.toLowerCase().includes(query);
  });

  // Group chats by date
  const today = filteredChats.filter(c => {
    const diff = Date.now() - c.updatedAt;
    return diff < 86400000;
  });
  const yesterday = filteredChats.filter(c => {
    const diff = Date.now() - c.updatedAt;
    return diff >= 86400000 && diff < 172800000;
  });
  const older = filteredChats.filter(c => {
    const diff = Date.now() - c.updatedAt;
    return diff >= 172800000;
  });

  return (
    <AnimatePresence mode="wait">
      {sidebarOpen ? (
        <motion.aside
          key="sidebar"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 280, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-full flex-shrink-0 overflow-hidden"
        >
          <div className="h-full w-[280px] glass-heavy flex flex-col border-r border-border">
            {/* Logo */}
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="font-display text-sm font-bold plasma-text logo-pulse tracking-wider">
                    AMMAR'S VERSE
                  </h1>
                  <p className="text-xs text-text-muted mt-0.5">Your calm AI companion</p>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 rounded-lg text-text-muted hover:text-text-secondary hover:bg-surface transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCreate}
                className="w-full mt-3 py-2.5 px-4 rounded-xl btn-plasma text-sm font-medium flex items-center gap-2 justify-center"
              >
                <Plus size={16} />
                New Conversation
              </motion.button>
            </div>

            {/* Search */}
            <div className="px-3 pt-3">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface/60 border border-border">
                <Search size={14} className="text-text-ghost" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search conversations"
                  className="flex-1 bg-transparent text-xs text-text-primary placeholder-text-ghost outline-none"
                />
              </div>
            </div>

            {/* Stats bar */}
            <div className="flex px-3 py-2 gap-2 border-b border-border">
              <div className="flex-1 flex items-center gap-1.5 bg-surface/50 rounded-lg px-2.5 py-1.5">
                <Brain size={12} className="text-plasma" />
                <span className="text-[11px] text-text-muted">{memories.length} memories</span>
              </div>
              <div className="flex-1 flex items-center gap-1.5 bg-surface/50 rounded-lg px-2.5 py-1.5">
                <FileText size={12} className="text-spark" />
                <span className="text-[11px] text-text-muted">{documents.filter(d=>d.status==='ready').length} docs</span>
              </div>
            </div>

            {/* Quick actions */}
            <div className="px-3 py-2 grid grid-cols-2 gap-2">
              <button
                onClick={handleCreate}
                className="rounded-xl border border-border bg-surface/60 px-3 py-2 text-[11px] text-text-secondary hover:text-text-primary hover:border-glow/40 transition-all hover:scale-[1.02]"
              >
                New chat
              </button>
              <button
                onClick={() => setDocsOpen(true)}
                className="rounded-xl border border-border bg-surface/60 px-3 py-2 text-[11px] text-text-secondary hover:text-text-primary hover:border-glow/40 transition-all hover:scale-[1.02]"
              >
                Documents
              </button>
              <button
                onClick={() => setSettingsOpen(true)}
                className="rounded-xl border border-border bg-surface/60 px-3 py-2 text-[11px] text-text-secondary hover:text-text-primary hover:border-glow/40 transition-all hover:scale-[1.02]"
              >
                Settings
              </button>
              <button
                onClick={() => setActiveChat(activeChatId || createChat())}
                className="rounded-xl border border-border bg-surface/60 px-3 py-2 text-[11px] text-text-secondary hover:text-text-primary hover:border-glow/40 transition-all hover:scale-[1.02]"
              >
                Focus mode
              </button>
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
              {filteredChats.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <MessageSquare size={32} className="text-text-ghost mx-auto mb-3" />
                  <p className="text-text-muted text-sm">No conversations yet</p>
                  <p className="text-text-ghost text-xs mt-1">Start a new chat above</p>
                </div>
              ) : (
                <>
                  {today.length > 0 && <ChatGroup label="Today" chats={today} activeChatId={activeChatId} editingId={editingId} editTitle={editTitle} setEditTitle={setEditTitle} startEdit={startEdit} confirmEdit={confirmEdit} setEditingId={setEditingId} hoveredId={hoveredId} setHoveredId={setHoveredId} setActiveChat={setActiveChat} deleteChat={deleteChat} exportChat={exportChat} />}
                  {yesterday.length > 0 && <ChatGroup label="Yesterday" chats={yesterday} activeChatId={activeChatId} editingId={editingId} editTitle={editTitle} setEditTitle={setEditTitle} startEdit={startEdit} confirmEdit={confirmEdit} setEditingId={setEditingId} hoveredId={hoveredId} setHoveredId={setHoveredId} setActiveChat={setActiveChat} deleteChat={deleteChat} exportChat={exportChat} />}
                  {older.length > 0 && <ChatGroup label="Older" chats={older} activeChatId={activeChatId} editingId={editingId} editTitle={editTitle} setEditTitle={setEditTitle} startEdit={startEdit} confirmEdit={confirmEdit} setEditingId={setEditingId} hoveredId={hoveredId} setHoveredId={setHoveredId} setActiveChat={setActiveChat} deleteChat={deleteChat} exportChat={exportChat} />}
                </>
              )}
            </div>

            {/* Bottom nav */}
            <div className="p-3 border-t border-border space-y-1">
              <button
                onClick={() => setDocsOpen(true)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-surface transition-colors text-sm"
              >
                <FileText size={16} className="text-spark" />
                Documents
                {documents.filter(d => d.status === 'ready').length > 0 && (
                  <span className="ml-auto bg-spark/20 text-spark text-xs px-1.5 py-0.5 rounded-full">
                    {documents.filter(d => d.status === 'ready').length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setSettingsOpen(true)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-surface transition-colors text-sm"
              >
                <Settings size={16} className="text-text-muted" />
                Settings
              </button>
            </div>
          </div>
        </motion.aside>
      ) : (
        <motion.div
          key="collapsed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="flex-shrink-0 h-full w-14 glass-heavy border-r border-border flex flex-col items-center py-4 gap-3"
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl text-plasma hover:bg-surface transition-colors"
          >
            <ChevronRight size={18} />
          </button>
          <button onClick={handleCreate} className="p-2 rounded-xl text-text-muted hover:text-plasma hover:bg-surface transition-colors">
            <Plus size={18} />
          </button>
          <button onClick={() => setDocsOpen(true)} className="p-2 rounded-xl text-text-muted hover:text-spark hover:bg-surface transition-colors">
            <FileText size={18} />
          </button>
          <div className="flex-1" />
          <button onClick={() => setSettingsOpen(true)} className="p-2 rounded-xl text-text-muted hover:text-text-secondary hover:bg-surface transition-colors">
            <Settings size={18} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ChatGroupProps {
  label: string;
  chats: any[];
  activeChatId: string | null;
  editingId: string | null;
  editTitle: string;
  setEditTitle: (v: string) => void;
  startEdit: (id: string, title: string, e: React.MouseEvent) => void;
  confirmEdit: (id: string) => void;
  setEditingId: (v: string | null) => void;
  hoveredId: string | null;
  setHoveredId: (v: string | null) => void;
  setActiveChat: (id: string) => void;
  deleteChat: (id: string) => void;
  exportChat: (id: string, e: React.MouseEvent) => void;
}

function ChatGroup({ label, chats, activeChatId, editingId, editTitle, setEditTitle, startEdit, confirmEdit, setEditingId, hoveredId, setHoveredId, setActiveChat, deleteChat, exportChat }: ChatGroupProps) {
  return (
    <div className="mb-3">
      <p className="text-[10px] text-text-ghost px-2 py-1 uppercase tracking-widest font-display">{label}</p>
      {chats.map(chat => (
        <motion.div
          key={chat.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            'group relative flex items-center gap-2 px-2 py-2 rounded-xl cursor-pointer mb-0.5 sidebar-item border border-transparent',
            activeChatId === chat.id && 'active'
          )}
          onClick={() => setActiveChat(chat.id)}
          onMouseEnter={() => setHoveredId(chat.id)}
          onMouseLeave={() => setHoveredId(null)}
        >
          <MessageSquare size={14} className={cn('flex-shrink-0', activeChatId === chat.id ? 'text-plasma' : 'text-text-muted')} />

          {editingId === chat.id ? (
            <div className="flex-1 flex items-center gap-1">
              <input
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') confirmEdit(chat.id);
                  if (e.key === 'Escape') setEditingId(null);
                }}
                className="flex-1 bg-surface text-text-primary text-xs px-2 py-1 rounded-lg outline-none border border-plasma/40"
                autoFocus
                onClick={e => e.stopPropagation()}
              />
              <button onClick={(e) => { e.stopPropagation(); confirmEdit(chat.id); }} className="p-1 text-glow hover:text-glow/80">
                <Check size={12} />
              </button>
              <button onClick={(e) => { e.stopPropagation(); setEditingId(null); }} className="p-1 text-danger hover:text-danger/80">
                <X size={12} />
              </button>
            </div>
          ) : (
            <>
              <span className={cn('flex-1 text-xs truncate', activeChatId === chat.id ? 'text-text-primary' : 'text-text-secondary')}>
                {chat.title}
              </span>
              {(hoveredId === chat.id || activeChatId === chat.id) && (
                <div className="flex items-center gap-0.5">
                  <button
                    onClick={(e) => startEdit(chat.id, chat.title, e)}
                    className="p-1 text-text-muted hover:text-text-secondary rounded transition-colors"
                  >
                    <Edit3 size={11} />
                  </button>
                  <button
                    onClick={(e) => exportChat(chat.id, e)}
                    className="p-1 text-text-muted hover:text-plasma rounded transition-colors"
                  >
                    <Download size={11} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteChat(chat.id); }}
                    className="p-1 text-text-muted hover:text-danger rounded transition-colors"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              )}
            </>
          )}
        </motion.div>
      ))}
    </div>
  );
}
