import React from 'react';
import { motion } from 'framer-motion';
import { X, SlidersHorizontal } from 'lucide-react';
import { Logo } from './Logo';

interface FiltersModalProps {
  filters: { minAge: number, maxAge: number, maxDistance: number };
  onUpdate: (filters: any) => void;
  onClose: () => void;
}

export function FiltersModal({ filters, onUpdate, onClose }: FiltersModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-bg/95 backdrop-blur-xl p-4"
    >
      <div className="w-full max-w-md glass-card rounded-[2.5rem] p-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-brand-accent/10 to-transparent" />
        
        <button onClick={onClose} className="absolute top-8 right-8 p-2 text-white/40 hover:text-white z-10">
          <X className="w-8 h-8" />
        </button>

        <div className="text-center mb-12 relative z-10">
          <Logo size={48} className="mx-auto mb-4" />
          <h2 className="text-3xl font-black text-white tracking-tight uppercase">Parámetros</h2>
          <p className="text-white/40 text-xs font-black uppercase tracking-[0.3em] mt-2">Ajusta tu búsqueda</p>
        </div>

        <div className="space-y-10">
          <div>
            <div className="flex justify-between items-center mb-6">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Rango de Edad</label>
              <span className="text-brand-accent font-black text-lg">{filters.minAge} - {filters.maxAge}</span>
            </div>
            <div className="space-y-4">
              <input
                type="range"
                min="18"
                max="100"
                value={filters.minAge}
                onChange={e => onUpdate({ ...filters, minAge: parseInt(e.target.value) })}
                className="w-full accent-brand-accent h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer"
              />
              <input
                type="range"
                min="18"
                max="100"
                value={filters.maxAge}
                onChange={e => onUpdate({ ...filters, maxAge: parseInt(e.target.value) })}
                className="w-full accent-brand-accent h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-6">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Distancia Máxima</label>
              <span className="text-brand-accent font-black text-lg">
                {filters.maxDistance >= 500 ? 'Todo el mundo' : `${filters.maxDistance} km`}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="500"
              value={filters.maxDistance}
              onChange={e => onUpdate({ ...filters, maxDistance: parseInt(e.target.value) })}
              className="w-full accent-brand-accent h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer"
            />
          </div>

          <button
            onClick={onClose}
            className="w-full py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest glow-button"
          >
            Aplicar Cambios
          </button>
        </div>
      </div>
    </motion.div>
  );
}
