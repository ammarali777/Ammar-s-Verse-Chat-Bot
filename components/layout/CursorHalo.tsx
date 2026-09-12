'use client';

import { useEffect } from 'react';

export function CursorHalo() {
  useEffect(() => {
    let frame: number | null = null;
    let idleTimer: number | null = null;
    const setHaloActive = (active: boolean) => {
      document.documentElement.style.setProperty('--cursor-active', active ? '1' : '0');
    };

    const scheduleIdle = () => {
      if (idleTimer) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setHaloActive(false), 1200);
    };

    const handleMove = (event: MouseEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const x = event.clientX;
        const y = event.clientY;
        document.documentElement.style.setProperty('--cursor-x', `${x}px`);
        document.documentElement.style.setProperty('--cursor-y', `${y}px`);
        setHaloActive(true);
        scheduleIdle();
        frame = null;
      });
    };

    const handleDown = () => {
      setHaloActive(true);
      scheduleIdle();
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('touchstart', handleDown, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('touchstart', handleDown);
      if (idleTimer) window.clearTimeout(idleTimer);
    };
  }, []);

  return <div className="cursor-halo" aria-hidden="true" />;
}
