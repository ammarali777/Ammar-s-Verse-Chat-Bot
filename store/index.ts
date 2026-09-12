import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Chat, Message, Memory, Document, AppSettings } from '@/types';

interface AppStore {
  // Chats
  chats: Chat[];
  activeChatId: string | null;
  createChat: () => string;
  deleteChat: (id: string) => void;
  renameChat: (id: string, title: string) => void;
  setActiveChat: (id: string) => void;
  addMessage: (chatId: string, message: Message) => void;
  updateLastMessage: (chatId: string, content: string, sources?: any[]) => void;
  clearChat: (chatId: string) => void;
  getActiveChat: () => Chat | null;

  // Memory
  memories: Memory[];
  addMemory: (memory: Omit<Memory, 'id' | 'createdAt'>) => void;
  removeMemory: (id: string) => void;
  clearMemory: () => void;

  // Documents
  documents: Document[];
  addDocument: (doc: Document) => void;
  removeDocument: (id: string) => void;
  updateDocumentStatus: (id: string, status: Document['status'], chunks?: number) => void;

  // Settings
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;

  // UI State
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  docsOpen: boolean;
  setDocsOpen: (open: boolean) => void;
}

const defaultSettings: AppSettings = {
  model: 'openai/gpt-3.5-turbo',
  temperature: 0.7,
  voiceEnabled: true,
  voiceAutoPlay: false,
  memoryEnabled: true,
  ragEnabled: true,
  streamingEnabled: true,
  personality: 'default',
  theme: 'void',
};

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Chats
      chats: [],
      activeChatId: null,

      createChat: () => {
        const id = uuidv4();
        const chat: Chat = {
          id,
          title: 'New Conversation',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
          model: get().settings.model,
        };
        set((s) => ({ chats: [chat, ...s.chats], activeChatId: id }));
        return id;
      },

      deleteChat: (id) => {
        set((s) => {
          const filtered = s.chats.filter((c) => c.id !== id);
          const newActive =
            s.activeChatId === id
              ? filtered.length > 0
                ? filtered[0].id
                : null
              : s.activeChatId;
          return { chats: filtered, activeChatId: newActive };
        });
      },

      renameChat: (id, title) => {
        set((s) => ({
          chats: s.chats.map((c) => (c.id === id ? { ...c, title } : c)),
        }));
      },

      setActiveChat: (id) => set({ activeChatId: id }),

      addMessage: (chatId, message) => {
        set((s) => ({
          chats: s.chats.map((c) => {
            if (c.id !== chatId) return c;
            const messages = [...c.messages, message];
            const title =
              c.title === 'New Conversation' && message.role === 'user'
                ? message.content.slice(0, 40) + (message.content.length > 40 ? '...' : '')
                : c.title;
            return { ...c, messages, title, updatedAt: Date.now() };
          }),
        }));
      },

      updateLastMessage: (chatId, content, sources) => {
        set((s) => ({
          chats: s.chats.map((c) => {
            if (c.id !== chatId) return c;
            const messages = [...c.messages];
            const last = messages[messages.length - 1];
            if (last && last.role === 'assistant') {
              messages[messages.length - 1] = { ...last, content, sources };
            }
            return { ...c, messages };
          }),
        }));
      },

      clearChat: (chatId) => {
        set((s) => ({
          chats: s.chats.map((c) =>
            c.id === chatId ? { ...c, messages: [], title: 'New Conversation' } : c
          ),
        }));
      },

      getActiveChat: () => {
        const s = get();
        return s.chats.find((c) => c.id === s.activeChatId) ?? null;
      },

      // Memory
      memories: [],

      addMemory: (mem) => {
        const memory: Memory = {
          ...mem,
          id: uuidv4(),
          createdAt: Date.now(),
        };
        set((s) => ({ memories: [...s.memories, memory] }));
      },

      removeMemory: (id) => {
        set((s) => ({ memories: s.memories.filter((m) => m.id !== id) }));
      },

      clearMemory: () => set({ memories: [] }),

      // Documents
      documents: [],

      addDocument: (doc) => {
        set((s) => ({ documents: [doc, ...s.documents] }));
      },

      removeDocument: (id) => {
        set((s) => ({ documents: s.documents.filter((d) => d.id !== id) }));
      },

      updateDocumentStatus: (id, status, chunks) => {
        set((s) => ({
          documents: s.documents.map((d) =>
            d.id === id ? { ...d, status, ...(chunks !== undefined ? { chunks } : {}) } : d
          ),
        }));
      },

      // Settings
      settings: defaultSettings,

      updateSettings: (settings) => {
        set((s) => ({ settings: { ...s.settings, ...settings } }));
      },

      // UI State
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      settingsOpen: false,
      setSettingsOpen: (open) => set({ settingsOpen: open }),
      docsOpen: false,
      setDocsOpen: (open) => set({ docsOpen: open }),
    }),
    {
      name: 'ammars-verse-store-v2',
      partialize: (s) => ({
        chats: s.chats,
        memories: s.memories,
        documents: s.documents,
        settings: s.settings,
        activeChatId: s.activeChatId,
      }),
    }
  )
);
