import React from 'react';
import { motion } from 'framer-motion';
import { Zap, X, Heart, MessageSquare, Clock, Users } from 'lucide-react';
import { UserProfile } from '../types';

interface CompatibilityPanelProps {
  myProfile: UserProfile;
  otherProfile: UserProfile;
  onClose: () => void;
}

export function CompatibilityPanel({ myProfile, otherProfile, onClose }: CompatibilityPanelProps) {
  const calculateMatch = (category: string) => {
    // Simple logic for demo
    if (category === 'energy') return myProfile.lifestyle?.socialEnergy === otherProfile.lifestyle?.socialEnergy ? 100 : 60;
    if (category === 'comm') return myProfile.lifestyle?.communication === otherProfile.lifestyle?.communication ? 100 : 70;
    if (category === 'intent') return myProfile.intent === otherProfile.intent ? 100 : 40;
    return 85;
  };

  const categories = [
    { label: 'Energía Social', score: calculateMatch('energy'), icon: Users, desc: 'Ambos sois extrovertidos' },
    { label: 'Comunicación', score: calculateMatch('comm'), icon: MessageSquare, desc: 'Preferís el mismo ritmo' },
    { label: 'Intención', score: calculateMatch('intent'), icon: Heart, desc: 'Buscáis lo mismo' },
    { label: 'Disponibilidad', score: 90, icon: Clock, desc: 'Horarios compatibles' }
  ];

  const totalScore = Math.floor(categories.reduce((acc, c) => acc + c.score, 0) / categories.length);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-brand-bg/90 backdrop-blur-md"
    >
      <div className="w-full max-w-md glass-card rounded-[3rem] p-10 space-y-8 border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-accent/10 blur-[100px] -mr-32 -mt-32" />
        
        <div className="flex items-center justify-between relative z-10">
          <h3 className="text-2xl font-black text-white uppercase tracking-tight">Sincronía Viva</h3>
          <button onClick={onClose} className="text-white/40"><X size={24} /></button>
        </div>

        <div className="text-center relative z-10">
          <div className="inline-block p-6 bg-brand-accent/20 rounded-[2.5rem] border border-brand-accent/30 mb-4">
            <span className="text-6xl font-black text-brand-accent">{totalScore}%</span>
          </div>
          <p className="text-[10px] font-black text-brand-accent uppercase tracking-[0.3em]">Compatibilidad Total</p>
        </div>

        <div className="space-y-4 relative z-10">
          {categories.map((c, i) => (
            <div key={i} className="p-5 bg-white/5 rounded-2xl border border-white/5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <c.icon size={16} className="text-white/40" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">{c.label}</span>
                </div>
                <span className="text-xs font-black text-brand-accent">{c.score}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mb-2">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${c.score}%` }}
                  className="h-full bg-brand-accent"
                />
              </div>
              <p className="text-[10px] font-bold text-white/40 uppercase">{c.desc}</p>
            </div>
          ))}
        </div>

        <button 
          onClick={onClose}
          className="w-full py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest shadow-[0_0_30px_rgba(34,211,238,0.4)]"
        >
          Cerrar Análisis
        </button>
      </div>
    </motion.div>
  );
}
