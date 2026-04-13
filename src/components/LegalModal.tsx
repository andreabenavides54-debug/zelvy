import React from 'react';
import { motion } from 'framer-motion';
import { X, Shield, Scale, FileText } from 'lucide-react';

interface LegalModalProps {
  type: 'terms' | 'privacy' | 'cookies';
  onClose: () => void;
}

export function LegalModal({ type, onClose }: LegalModalProps) {
  const content = {
    terms: {
      title: 'Términos y Condiciones',
      icon: Scale,
      text: `
        Bienvenido a Zelvy. Al usar nuestra aplicación, aceptas los siguientes términos:
        
        1. Uso del Servicio: Zelvy es una plataforma para conectar personas con intereses comunes. Debes tener al menos 18 años para usar la app.
        2. Conducta del Usuario: No se permite el acoso, contenido explícito no consentido o comportamiento fraudulento.
        3. Propiedad Intelectual: Todo el contenido de la app es propiedad de Zelvy o sus licenciantes.
        4. Limitación de Responsabilidad: Zelvy no se hace responsable de las interacciones fuera de la aplicación.
        5. Modificaciones: Nos reservamos el derecho de modificar estos términos en cualquier momento.
      `
    },
    privacy: {
      title: 'Política de Privacidad',
      icon: Shield,
      text: `
        En Zelvy, tu privacidad es nuestra prioridad.
        
        1. Datos que Recopilamos: Recopilamos información de tu perfil, ubicación (con tu permiso) e interacciones en la app.
        2. Uso de los Datos: Utilizamos tus datos para mejorar los matches y garantizar la seguridad de la comunidad.
        3. Compartir Información: No vendemos tus datos personales a terceros.
        4. Seguridad: Implementamos medidas de seguridad avanzadas para proteger tu información.
        5. Tus Derechos: Puedes acceder, rectificar o eliminar tus datos en cualquier momento desde los ajustes.
      `
    },
    cookies: {
      title: 'Política de Cookies',
      icon: FileText,
      text: `
        Zelvy utiliza cookies para mejorar tu experiencia.
        
        1. ¿Qué son las cookies?: Pequeños archivos de texto que se guardan en tu dispositivo.
        2. Tipos de Cookies: Utilizamos cookies técnicas (necesarias) y analíticas (para entender cómo usas la app).
        3. Control: Puedes gestionar las cookies desde la configuración de tu navegador.
      `
    }
  };

  const active = content[type];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-brand-bg/95 backdrop-blur-2xl"
    >
      <div className="w-full max-w-md h-[70vh] glass-card rounded-[3rem] flex flex-col overflow-hidden border border-white/10 shadow-2xl">
        <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-accent/10 rounded-xl text-brand-accent">
              <active.icon size={20} />
            </div>
            <h2 className="text-xl font-black text-white tracking-tight uppercase">{active.title}</h2>
          </div>
          <button onClick={onClose} className="p-2 bg-white/5 rounded-xl text-white/40 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
          <div className="prose prose-invert max-w-none">
            {active.text.split('\n').map((line, i) => (
              <p key={i} className="text-white/60 text-sm leading-relaxed font-medium">
                {line.trim()}
              </p>
            ))}
          </div>
          
          <div className="pt-8 text-center">
            <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Última actualización: Abril 2026</p>
          </div>
        </div>

        <div className="p-8 bg-white/5 border-t border-white/5">
          <button
            onClick={onClose}
            className="w-full py-4 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest glow-button"
          >
            Entendido
          </button>
        </div>
      </div>
    </motion.div>
  );
}
