'use client';

import { motion } from 'framer-motion';
import { Sparkles, Orbit, ArrowRight } from 'lucide-react';

interface LandingExperienceProps {
  onEnter: () => void;
}

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.18, delayChildren: 0.25 },
  },
};

const item = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
  },
};

export function LandingExperience({ onEnter }: LandingExperienceProps) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="flex-1 relative overflow-hidden">
      <div className="absolute inset-0 landing-particles" />
      <div className="absolute inset-0 landing-glow" />

      <div className="relative h-full flex items-center justify-center px-6">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="max-w-3xl w-full text-center"
        >
          <motion.div variants={item} className="flex items-center justify-center gap-3 text-text-muted text-xs uppercase tracking-[0.35em]">
            <span className="inline-flex items-center gap-2">
              <Sparkles size={14} className="text-glow" />
              Ammar's Verse
            </span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">Cinematic AI OS</span>
          </motion.div>

          <motion.div variants={item} className="landing-orb mx-auto my-10">
            <div className="landing-orb-core" />
            <div className="landing-orb-ring" />
            <div className="landing-orb-ring landing-orb-ring-delayed" />
            <div className="landing-orb-pulse" />
          </motion.div>

          <motion.h1
            variants={item}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold leading-tight text-text-primary"
          >
            {greeting}. Step into a calmer, more human AI presence.
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-4 text-base sm:text-lg text-text-secondary max-w-2xl mx-auto"
          >
            Ammar's Verse blends memory, voice, and cinematic intelligence to feel less like software and more like a companion.
          </motion.p>

          <motion.div variants={item} className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onEnter}
              className="px-6 py-3 rounded-full btn-plasma text-sm font-semibold flex items-center gap-2"
            >
              Enter the Verse
              <ArrowRight size={16} />
            </button>
            <button
              onClick={onEnter}
              className="px-6 py-3 rounded-full glass border border-border text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              Skip intro
            </button>
          </motion.div>

          <motion.div variants={item} className="mt-10 flex items-center justify-center gap-6 text-xs text-text-muted">
            <div className="flex items-center gap-2">
              <Orbit size={14} className="text-plasma" />
              Presence-aware memory
            </div>
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-ember" />
              Emotional response cadence
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
