import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X, MessageSquare, Heart, Send } from 'lucide-react';

interface FeedbackModalProps {
  onClose: () => void;
}

export function FeedbackModal({ onClose }: FeedbackModalProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (rating === 0) return;
    // In a real app, send to analytics or firestore
    setSubmitted(true);
    setTimeout(onClose, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-bg/95 backdrop-blur-xl"
    >
      <div className="w-full max-w-md glass-card rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-6 right-6 p-3 bg-white/5 rounded-2xl text-white/40 hover:text-white transition-colors">
          <X size={24} />
        </button>

        <div className="p-10 text-center">
          <AnimatePresence mode="wait">
            {!submitted ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div>
                  <div className="w-20 h-20 bg-brand-accent/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-brand-accent">
                    <MessageSquare size={32} />
                  </div>
                  <h2 className="text-2xl font-black text-white tracking-tight uppercase">¿Qué te parece Zelvy?</h2>
                  <p className="text-[10px] font-black text-brand-accent uppercase tracking-widest mt-1">Tu opinión nos ayuda a mejorar</p>
                </div>

                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-2 transition-transform hover:scale-125"
                    >
                      <Star
                        size={32}
                        className={star <= rating ? 'fill-brand-accent text-brand-accent' : 'text-white/10'}
                      />
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  <textarea
                    placeholder="Cuéntanos tu experiencia..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-sm focus:border-brand-accent outline-none min-h-[100px] resize-none"
                  />
                  <button
                    onClick={handleSubmit}
                    disabled={rating === 0}
                    className="w-full py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                  >
                    <Send size={18} />
                    Enviar Feedback
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="thanks"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 space-y-6"
              >
                <div className="w-24 h-24 bg-brand-secondary rounded-full flex items-center justify-center mx-auto text-brand-bg shadow-[0_0_50px_rgba(190,242,100,0.4)]">
                  <Heart size={48} fill="currentColor" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight">¡Gracias!</h2>
                  <p className="text-[10px] font-bold text-brand-secondary uppercase tracking-widest mt-1">Seguimos mejorando para ti</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
