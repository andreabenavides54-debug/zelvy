import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Zap, Star, X, Check } from 'lucide-react';
import { Logo } from './Logo';

interface SubscriptionModalProps {
  onClose: () => void;
  onSelect: (tier: 'plus' | 'gold' | 'platinum') => void;
  userAge?: number;
}

export function SubscriptionModal({ onClose, onSelect, userAge = 25 }: SubscriptionModalProps) {
  const [duration, setDuration] = useState<1 | 6 | 12>(1);

  const plans = [
    {
      id: 'plus' as const,
      name: 'Zelvy Plus',
      icon: Zap,
      color: 'text-brand-accent',
      borderColor: 'border-brand-accent/20',
      bgColor: 'bg-brand-accent/5',
      price: userAge < 30 ? 4.99 : 7.99,
      features: ['Sparks ilimitados', 'Salto dimensional (Passport)', 'Rebobinar', 'IA: Rompehielos ilimitados']
    },
    {
      id: 'gold' as const,
      name: 'Zelvy Gold',
      icon: Shield,
      color: 'text-brand-secondary',
      borderColor: 'border-brand-secondary/20',
      bgColor: 'bg-brand-secondary/5',
      price: userAge < 30 ? 9.99 : 14.99,
      features: [
        'Ver quién te ha dado Spark', 
        '5 Super Sparks/semana', 
        'IA: Rescatar Charla (Revive)', 
        'Contactos de Confianza ilimitados',
        '¡Y todo lo que te gusta de Zelvy Plus!'
      ]
    },
    {
      id: 'platinum' as const,
      name: 'Zelvy Platinum',
      icon: Star,
      color: 'text-white',
      borderColor: 'border-white/20',
      bgColor: 'bg-white/5',
      price: userAge < 30 ? 14.99 : 19.99,
      features: [
        'Mensaje antes de conectar', 
        'IA: Sugerir Plan de Cita', 
        'Historial de 7 días', 
        'Modo Incógnito Avanzado',
        '¡Y todo lo que te gusta de Zelvy Gold!'
      ]
    }
  ];

  const getDiscountedPrice = (basePrice: number) => {
    if (duration === 12) return (basePrice * 0.5).toFixed(2);
    if (duration === 6) return (basePrice * 0.75).toFixed(2);
    return basePrice.toFixed(2);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-bg/95 backdrop-blur-xl p-4"
    >
      <div className="w-full max-w-md glass-card rounded-[2.5rem] p-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-brand-accent/10 to-transparent" />
        
        <button onClick={onClose} className="absolute top-6 right-6 p-2 text-white/40 hover:text-white z-10">
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-10 relative z-10">
          <Logo size={48} className="mx-auto mb-4" />
          <h2 className="text-3xl font-black text-white tracking-tight uppercase">MEJORA TU ZELVY</h2>
          <p className="text-white/40 text-sm font-medium mt-2">Conecta con más intensidad con funciones premium.</p>
        </div>

        {/* Duration Selector */}
        <div className="flex bg-white/5 p-1.5 rounded-2xl mb-8 border border-white/5">
          {[1, 6, 12].map((d) => (
            <button
              key={d}
              onClick={() => setDuration(d as any)}
              className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${
                duration === d ? 'bg-brand-accent text-brand-bg shadow-lg' : 'text-white/40 hover:text-white/60'
              }`}
            >
              {d} {d === 1 ? 'MES' : 'MESES'}
              {d > 1 && <span className="block text-[8px] opacity-60">-{d === 12 ? '50%' : '25%'}</span>}
            </button>
          ))}
        </div>

        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {plans.map((plan) => (
            <motion.button
              key={plan.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(plan.id)}
              className={`w-full p-6 rounded-[2rem] border-2 text-left transition-all relative overflow-hidden group ${plan.borderColor} ${plan.bgColor}`}
            >
              {plan.id === 'gold' && (
                <div className="absolute top-0 right-0 bg-brand-secondary text-brand-bg px-4 py-1 text-[8px] font-black uppercase tracking-widest rounded-bl-xl">
                  Más Popular
                </div>
              )}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl bg-white/5 border ${plan.borderColor}`}>
                    <plan.icon className={`w-5 h-5 ${plan.color}`} />
                  </div>
                  <h3 className="font-black text-white tracking-tight">{plan.name}</h3>
                </div>
                <div className="text-right">
                  <span className="text-xl font-black text-white tracking-tighter">${getDiscountedPrice(plan.price)}</span>
                  <span className="text-[10px] text-white/40 block font-bold">/mes</span>
                </div>
              </div>
              <ul className="space-y-2">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-[10px] text-white/60 font-medium">
                    <Check className={`w-3 h-3 ${plan.color}`} />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
