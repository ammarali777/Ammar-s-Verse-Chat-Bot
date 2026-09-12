'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { Sidebar } from '@/components/layout/Sidebar';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { SettingsPanel } from '@/components/layout/SettingsPanel';
import { DocumentsPanel } from '@/components/layout/DocumentsPanel';
import { LandingExperience } from '@/components/layout/LandingExperience';
import { CursorHalo } from '@/components/layout/CursorHalo';
import { useAppStore } from '@/store';

export default function Home() {
  const { createChat, activeChatId, setActiveChat, chats } = useAppStore();
  const [showLanding, setShowLanding] = useState(true);

  // Auto-create a chat on first load
  useEffect(() => {
    if (chats.length === 0) {
      const id = createChat();
      setActiveChat(id);
    } else if (!activeChatId && chats.length > 0) {
      setActiveChat(chats[0].id);
    }
  }, []);

  useEffect(() => {
    try {
      const seen = localStorage.getItem('ammars-verse-landing-seen');
      if (seen === 'true') setShowLanding(false);
    } catch {}
  }, []);

  const handleEnter = () => {
    try {
      localStorage.setItem('ammars-verse-landing-seen', 'true');
    } catch {}
    setShowLanding(false);
  };

  return (
    <div className="h-screen flex bg-void relative overflow-hidden">
      {/* Ambient background effects */}
      <div className="fixed inset-0 ambient-grid pointer-events-none" />
      <div className="fixed inset-0 ambient-aurora pointer-events-none" />
      <div className="fixed inset-0 ambient-noise pointer-events-none" />
      <div className="fixed top-0 left-1/4 w-[32rem] h-[32rem] bg-plasma/10 rounded-full blur-[120px] pointer-events-none animate-drift" />
      <div className="fixed bottom-0 right-1/4 w-[28rem] h-[28rem] bg-pulse/10 rounded-full blur-[120px] pointer-events-none animate-drift" />
      <CursorHalo />

      {showLanding ? (
        <LandingExperience onEnter={handleEnter} />
      ) : (
        <>
          {/* Sidebar */}
          <Sidebar />

          {/* Main content */}
          <motion.main
            className="flex-1 flex flex-col min-w-0 relative"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="absolute inset-x-0 top-0 h-32 ambient-halo pointer-events-none" />
            <ChatWindow />
          </motion.main>
        </>
      )}

      {/* Modals */}
      <SettingsPanel />
      <DocumentsPanel />

      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(10, 16, 30, 0.95)',
            border: '1px solid rgba(70, 120, 180, 0.6)',
            color: '#eaf2ff',
            backdropFilter: 'blur(24px)',
            fontFamily: 'var(--font-body)',
          },
        }}
      />
    </div>
  );
}
