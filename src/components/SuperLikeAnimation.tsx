import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Zap, Sparkles } from 'lucide-react';

interface SuperLikeAnimationProps {
  isVisible: boolean;
  onComplete: () => void;
}

export function SuperLikeAnimation({ isVisible, onComplete }: SuperLikeAnimationProps) {
  // Simulate a sound effect (visual representation or actual Audio API if needed)
  useEffect(() => {
    if (isVisible) {
      // In a real environment, we would play a sound here:
      // const audio = new Audio('/super-like.mp3');
      // audio.play();
      console.log("🔊 SUPER CRUSH SOUND TRIGGERED");
    }
  }, [isVisible]);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center bg-brand-bg/40 backdrop-blur-md"
        >
          {/* Shockwave Rings */}
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={`ring-${i}`}
              initial={{ scale: 0, opacity: 0.8, border: '2px solid #f43f5e' }}
              animate={{ scale: 4, opacity: 0 }}
              transition={{ duration: 1, delay: i * 0.2, ease: "easeOut" }}
              className="absolute w-64 h-64 rounded-full"
            />
          ))}

          {/* Background Rays */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(24)].map((_, i) => (
              <motion.div
                key={`ray-${i}`}
                initial={{ opacity: 0, rotate: i * 15, scale: 0 }}
                animate={{ opacity: [0, 0.8, 0], scale: [0, 2.5, 4] }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="absolute top-1/2 left-1/2 w-0.5 h-[100vh] bg-gradient-to-t from-brand-accent via-brand-secondary to-transparent origin-bottom -translate-x-1/2 -translate-y-full"
              />
            ))}
          </div>

          {/* Main Star Container */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ 
              scale: [0, 1.8, 1], 
              rotate: [0, 360, 720],
            }}
            transition={{ duration: 0.8, ease: "backOut" }}
            className="relative z-10"
          >
            {/* Glow Aura */}
            <motion.div 
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.5, 0.8, 0.5]
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-brand-accent blur-[100px] rounded-full"
            />

            <div className="bg-brand-accent p-10 rounded-[3rem] shadow-[0_0_120px_rgba(244,63,94,0.8)] relative overflow-hidden">
              <Star className="w-24 h-24 text-white fill-white relative z-10" />
              <motion.div 
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12"
              />
            </div>
            
            {/* Exploding Sparkles */}
            {[...Array(30)].map((_, i) => (
              <motion.div
                key={`sparkle-${i}`}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ 
                  x: (Math.random() - 0.5) * 600, 
                  y: (Math.random() - 0.5) * 600, 
                  opacity: 0,
                  scale: 0,
                  rotate: Math.random() * 360
                }}
                transition={{ duration: 1.5, delay: 0.1, ease: "easeOut" }}
                className="absolute top-1/2 left-1/2"
              >
                <Sparkles className="w-6 h-6 text-brand-secondary fill-brand-secondary" />
              </motion.div>
            ))}
          </motion.div>

          {/* Text Content */}
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6, type: "spring" }}
            className="absolute bottom-1/4 text-center z-20"
          >
            <motion.h2 
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="text-7xl font-black text-white tracking-tighter italic uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.5)]"
            >
              SUPER <br/>
              <span className="text-brand-accent">CRUSH</span>
            </motion.h2>
            <div className="mt-6 flex items-center justify-center gap-3 bg-white/10 backdrop-blur-md px-6 py-2 rounded-full border border-white/20">
              <Zap className="w-5 h-5 text-brand-secondary fill-brand-secondary animate-pulse" />
              <span className="text-white font-black tracking-[0.4em] text-[10px] uppercase">Conexión Galáctica</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
