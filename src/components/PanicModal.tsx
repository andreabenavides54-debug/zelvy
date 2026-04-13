import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Phone, X, AlertTriangle, Users, MapPin, Check } from 'lucide-react';

interface PanicModalProps {
  onClose: () => void;
  trustedContactsCount: number;
}

export function PanicModal({ onClose, trustedContactsCount }: PanicModalProps) {
  const [countdown, setCountdown] = useState(5);
  const [isActive, setIsActive] = useState(true);
  const [status, setStatus] = useState<'countdown' | 'alerting' | 'finished'>('countdown');

  useEffect(() => {
    if (status === 'countdown' && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (status === 'countdown' && countdown === 0) {
      setStatus('alerting');
      setTimeout(() => setStatus('finished'), 3000);
    }
  }, [countdown, status]);

  const emergencyNumbers = {
    spain: '112',
    mexico: '911',
    colombia: '123',
    argentina: '911',
    chile: '133'
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-red-600/95 backdrop-blur-2xl"
    >
      <div className="w-full max-w-md text-center">
        <AnimatePresence mode="wait">
          {status === 'countdown' && (
            <motion.div
              key="countdown"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.1, opacity: 0 }}
              className="space-y-8"
            >
              <div className="w-32 h-32 bg-white rounded-full mx-auto flex items-center justify-center shadow-2xl">
                <span className="text-6xl font-black text-red-600">{countdown}</span>
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-black text-white uppercase tracking-tight">Alerta de Pánico</h2>
                <p className="text-white/80 font-bold text-sm px-10">
                  En {countdown} segundos notificaremos a emergencias y a tus contactos de confianza.
                </p>
              </div>
              <button
                onClick={onClose}
                className="px-10 py-5 bg-white text-red-600 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition-transform"
              >
                Cancelar Alerta
              </button>
            </motion.div>
          )}

          {status === 'alerting' && (
            <motion.div
              key="alerting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="w-32 h-32 bg-white rounded-full mx-auto flex items-center justify-center shadow-[0_0_50px_rgba(255,255,255,0.5)]"
              >
                <Shield size={64} className="text-red-600" />
              </motion.div>
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-white uppercase tracking-tight">Alertando...</h2>
                <p className="text-white/80 font-bold text-sm">Enviando ubicación y señal de auxilio.</p>
              </div>
              <div className="grid grid-cols-1 gap-3 px-10">
                <div className="flex items-center gap-4 p-4 bg-white/10 rounded-2xl border border-white/20">
                  <Phone className="text-white" size={20} />
                  <span className="text-white font-bold text-xs uppercase tracking-widest">Llamando al 112 (Emergencias)</span>
                </div>
                <div className="flex items-center gap-4 p-4 bg-white/10 rounded-2xl border border-white/20">
                  <Users className="text-white" size={20} />
                  <span className="text-white font-bold text-xs uppercase tracking-widest">Notificando a {trustedContactsCount} contactos</span>
                </div>
              </div>
            </motion.div>
          )}

          {status === 'finished' && (
            <motion.div
              key="finished"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="w-32 h-32 bg-white rounded-full mx-auto flex items-center justify-center">
                <Check size={64} className="text-green-500" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-white uppercase tracking-tight">Alerta Enviada</h2>
                <p className="text-white/80 font-bold text-sm">La ayuda está en camino. Mantén la calma.</p>
              </div>
              <button
                onClick={onClose}
                className="px-10 py-5 bg-white text-red-600 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl"
              >
                Cerrar
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
