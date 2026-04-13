import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Send, MessageSquare, Bug, Lightbulb, Trash2 } from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface SupportModalProps {
  onClose: () => void;
  onShowAlert?: (message: string, type: 'success' | 'error' | 'info') => void;
}

type TicketType = 'support' | 'bug' | 'suggestion' | 'deletion';

export function SupportModal({ onClose, onShowAlert }: SupportModalProps) {
  const [type, setType] = useState<TicketType>('support');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !message.trim()) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'support_tickets'), {
        userId: auth.currentUser.uid,
        userEmail: auth.currentUser.email,
        type,
        subject: subject || (type === 'deletion' ? 'Solicitud de Eliminación' : 'Sin asunto'),
        message,
        status: 'open',
        createdAt: serverTimestamp()
      });
      
      onShowAlert?.("Petición enviada con éxito. Te contactaremos pronto.", 'success');
      onClose();
    } catch (error) {
      console.error("Error sending ticket:", error);
      onShowAlert?.("Error al enviar la petición. Inténtalo de nuevo.", 'error');
    } finally {
      setLoading(false);
    }
  };

  const types: { id: TicketType; label: string; icon: any; color: string }[] = [
    { id: 'support', label: 'Soporte', icon: MessageSquare, color: 'text-brand-accent' },
    { id: 'bug', label: 'Error', icon: Bug, color: 'text-red-400' },
    { id: 'suggestion', label: 'Sugerencia', icon: Lightbulb, color: 'text-brand-secondary' },
    { id: 'deletion', label: 'Eliminación', icon: Trash2, color: 'text-white/40' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-brand-bg/95 backdrop-blur-xl"
    >
      <div className="w-full max-w-md glass-card rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl">
        <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight uppercase">Ayuda y Soporte</h2>
            <p className="text-[10px] font-black text-brand-accent uppercase tracking-widest mt-1">Centro de Peticiones</p>
          </div>
          <button onClick={onClose} className="p-3 bg-white/5 rounded-2xl text-white/40 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-3">
            {types.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id)}
                className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${
                  type === t.id 
                    ? 'bg-white/10 border-brand-accent' 
                    : 'bg-white/5 border-white/5 hover:bg-white/10'
                }`}
              >
                <t.icon size={20} className={type === t.id ? t.color : 'text-white/20'} />
                <span className={`text-[10px] font-black uppercase tracking-widest ${
                  type === t.id ? 'text-white' : 'text-white/40'
                }`}>
                  {t.label}
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-2">Asunto (Opcional)</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="¿En qué podemos ayudarte?"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-brand-accent outline-none transition-all font-medium"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-2">Mensaje</label>
              <textarea
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe tu petición detalladamente..."
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-brand-accent outline-none transition-all font-medium resize-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !message.trim()}
            className="w-full py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(34,211,238,0.3)] disabled:opacity-50"
          >
            {loading ? (
              'Enviando...'
            ) : (
              <>
                <Send size={18} />
                Enviar Petición
              </>
            )}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
