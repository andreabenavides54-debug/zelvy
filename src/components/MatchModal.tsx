import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Zap, Heart, Sparkles } from 'lucide-react';
import { Logo } from './Logo';
import { UserProfile } from '../types';

interface MatchModalProps {
  profile: UserProfile;
  currentUserPhotoURL?: string;
  onClose: () => void;
  onChat: () => void;
}

export function MatchModal({ profile, currentUserPhotoURL, onClose, onChat }: MatchModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-bg/98 backdrop-blur-3xl p-4 overflow-hidden"
    >
      {/* Background Energy Field */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-accent/20 blur-[120px] rounded-full"
        />
      </div>

      <div className="relative w-full max-w-sm text-center z-10">
        {/* Explosion Particles */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(30)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, x: 0, y: 0 }}
              animate={{ 
                scale: [0, 1, 0],
                x: (Math.random() - 0.5) * 600,
                y: (Math.random() - 0.5) * 600,
                rotate: Math.random() * 360
              }}
              transition={{ duration: 2, delay: 0.2, ease: "easeOut" }}
              className="absolute top-1/2 left-1/2"
            >
              <Sparkles className="w-4 h-4 text-brand-secondary fill-brand-secondary opacity-40" />
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", damping: 15 }}
          className="relative mb-16"
        >
          <div className="flex justify-center items-center gap-4 relative">
            {/* Left User (Me) */}
            <motion.div 
              initial={{ x: -100, rotate: -20 }}
              animate={{ x: 0, rotate: -8 }}
              className="w-32 h-32 rounded-[2rem] border-4 border-white/10 shadow-2xl overflow-hidden glass-card z-20"
            >
              <img src={currentUserPhotoURL || "https://picsum.photos/seed/me/200/200"} alt="Me" className="w-full h-full object-cover" />
            </motion.div>

            {/* Connection Lightning */}
            <div className="absolute w-full h-1 flex items-center justify-center z-10">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.5, duration: 0.3 }}
                className="w-48 h-1 bg-gradient-to-r from-brand-accent via-white to-brand-secondary shadow-[0_0_20px_rgba(34,211,238,1)]"
              />
              <motion.div
                animate={{ 
                  opacity: [0, 1, 0],
                  scale: [1, 1.5, 1]
                }}
                transition={{ duration: 0.2, repeat: Infinity }}
                className="absolute"
              >
                <Zap className="w-12 h-12 text-white fill-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
              </motion.div>
            </div>

            {/* Right User (Them) */}
            <motion.div 
              initial={{ x: 100, rotate: 20 }}
              animate={{ x: 0, rotate: 8 }}
              className="w-32 h-32 rounded-[2rem] border-4 border-brand-accent/30 shadow-2xl overflow-hidden glass-card z-20"
            >
              <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </motion.div>
          </div>

          {/* Floating Hearts */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={`heart-${i}`}
              initial={{ opacity: 0, y: 0 }}
              animate={{ 
                opacity: [0, 1, 0],
                y: -100 - Math.random() * 100,
                x: (Math.random() - 0.5) * 200
              }}
              transition={{ duration: 2, delay: 0.8 + i * 0.2, repeat: Infinity }}
              className="absolute top-0 left-1/2"
            >
              <Heart className="w-6 h-6 text-brand-accent fill-brand-accent" />
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <div className="inline-block px-4 py-1 bg-brand-accent/10 border border-brand-accent/20 rounded-full mb-6">
            <span className="text-brand-accent font-black text-[10px] uppercase tracking-[0.4em]">Química Detectada</span>
          </div>
          
          <h2 className="text-7xl font-black text-white mb-4 tracking-tighter leading-none uppercase italic">
            ZELVY <br/>
            <span className="text-brand-accent">SPARK</span>
          </h2>
          
          <p className="text-white/40 mb-12 font-medium text-sm px-8 leading-relaxed">
            Las órbitas se han alineado. <br/>
            Tú y <span className="text-white font-black">{profile.displayName}</span> tenéis una conexión real.
          </p>

          <div className="space-y-4 px-6">
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onChat}
              className="w-full py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xl flex items-center justify-center gap-3 glow-button"
            >
              <MessageSquare className="w-6 h-6 fill-current" />
              ENVIAR MENSAJE
            </motion.button>
            
            <button
              onClick={onClose}
              className="w-full py-4 text-white/20 font-black text-xs uppercase tracking-[0.3em] hover:text-white transition-colors"
            >
              Seguir explorando
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
