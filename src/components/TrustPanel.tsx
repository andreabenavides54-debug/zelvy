import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Check, X, Trophy, Zap, MessageSquare, Clock } from 'lucide-react';
import { UserProfile } from '../types';

interface TrustPanelProps {
  profile: UserProfile;
  onClose: () => void;
}

export function TrustPanel({ profile, onClose }: TrustPanelProps) {
  const metrics = [
    { label: 'Tasa de Respuesta', value: `${profile.responseRate}%`, icon: MessageSquare, color: 'text-brand-accent' },
    { label: 'Perfil Completado', value: '100%', icon: Check, color: 'text-brand-secondary' },
    { label: 'Verificación', value: profile.verificationLevel?.selfie ? 'Nivel 2' : 'Nivel 1', icon: Shield, color: 'text-white' },
    { label: 'Ghosting', value: profile.ghostingCount || 0, icon: X, color: 'text-red-400' }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      className="fixed inset-0 z-[60] flex items-end justify-center p-4 bg-brand-bg/80 backdrop-blur-sm"
    >
      <div className="w-full max-w-md glass-card rounded-[3rem] p-8 space-y-8 border border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-brand-accent/10 rounded-2xl border border-brand-accent/20">
              <Trophy className="text-brand-accent" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Score de Intención</h3>
              <p className="text-[10px] font-bold text-brand-accent uppercase tracking-widest">Nivel de Confianza Real</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/40"><X size={24} /></button>
        </div>

        <div className="relative h-32 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 rounded-full border-4 border-white/5 flex items-center justify-center">
              <div className="text-center">
                <span className="text-4xl font-black text-white">{profile.qualityScore}</span>
                <p className="text-[8px] font-black text-white/40 uppercase tracking-widest">Puntos</p>
              </div>
            </div>
          </div>
          <svg className="w-40 h-40 -rotate-90">
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="transparent"
              stroke="currentColor"
              strokeWidth="8"
              strokeDasharray={440}
              strokeDashoffset={440 - (440 * profile.qualityScore) / 100}
              className="text-brand-accent"
            />
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {metrics.map((m, i) => (
            <div key={i} className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
              <m.icon className={m.color} size={16} />
              <p className="text-[8px] font-black text-white/40 uppercase tracking-widest">{m.label}</p>
              <p className="text-sm font-black text-white">{m.value}</p>
            </div>
          ))}
        </div>

        <div className="p-5 bg-brand-accent/10 border border-brand-accent/20 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <Zap size={16} className="text-brand-accent" />
            <p className="text-[10px] font-black text-brand-accent uppercase tracking-widest">Análisis de la App</p>
          </div>
          <p className="text-xs font-medium text-white/60 leading-relaxed">
            {profile.qualityScore > 90 
              ? "Este usuario es un 'Conversador Real'. Suele responder rápido y concreta citas."
              : "Usuario verificado con actividad regular. Recomendado para charlar."}
          </p>
        </div>

        <button 
          onClick={onClose}
          className="w-full py-5 bg-white/5 text-white rounded-2xl font-black text-xs uppercase tracking-widest"
        >
          Entendido
        </button>
      </div>
    </motion.div>
  );
}
