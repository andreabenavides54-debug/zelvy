import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft, Shield, Zap, MapPin, ChevronLeft, MoreVertical, ShieldAlert, X, Clock } from 'lucide-react';
import { Logo } from './Logo';
import { useChat } from '../hooks';
import { useAuth } from '../AuthContext';
import { UserProfile } from '../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { GoogleGenAI } from "@google/genai";

interface ChatViewProps {
  matchId: string;
  currentUser: UserProfile;
  otherUser: UserProfile;
  onBack: () => void;
}

export function ChatView({ matchId, currentUser, otherUser, onBack }: ChatViewProps) {
  const { user } = useAuth();
  const [inputText, setInputText] = useState('');
  const { messages, sendMessage } = useChat(matchId);
  const [isGeneratingIcebreaker, setIsGeneratingIcebreaker] = useState(false);
  const [showSafety, setShowSafety] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText.trim());
    setInputText('');
  };

  const generateIcebreaker = async () => {
    setIsGeneratingIcebreaker(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `Eres un experto en psicología de la atracción y citas para la app Zelvy. Zelvy se enfoca en la química real y conexiones profundas.
      Genera un rompehielos inteligente, divertido y personalizado.
      Mi perfil: ${currentUser.displayName}, intereses: ${currentUser.hobbies?.join(', ')}. 
      Su perfil: ${otherUser.displayName}, intereses: ${otherUser.hobbies?.join(', ')}, bio: ${otherUser.bio}.
      Evita los clichés. Genera solo una frase corta que invite a una conversación real.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      if (response.text) {
        setInputText(response.text.trim().replace(/^"|"$/g, ''));
      }
    } catch (error) {
      console.error("Icebreaker failed", error);
    } finally {
      setIsGeneratingIcebreaker(false);
    }
  };

  const reviveChat = async () => {
    setIsGeneratingIcebreaker(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const lastMessages = messages.slice(-5).map(m => `${m.senderId === currentUser.uid ? 'Yo' : otherUser.displayName}: ${m.text}`).join('\n');
      const prompt = `La conversación en Zelvy se ha enfriado. Zelvy premia a los usuarios que mantienen viva la química.
      Sugiere una frase para rescatar la charla de forma natural y con "vibe", basándote en este contexto:\n${lastMessages}\nIntereses de ${otherUser.displayName}: ${otherUser.hobbies?.join(', ')}. Genera solo la frase.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      if (response.text) {
        setInputText(response.text.trim().replace(/^"|"$/g, ''));
      }
    } catch (error) {
      console.error("Revive failed", error);
    } finally {
      setIsGeneratingIcebreaker(false);
    }
  };

  const suggestPlan = async () => {
    setIsGeneratingIcebreaker(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `Sugiere un plan de cita divertido y original para ${currentUser.displayName} y ${otherUser.displayName} basándote en sus intereses comunes: ${currentUser.hobbies?.filter(h => otherUser.hobbies?.includes(h)).join(', ') || 'Cine y Café'}. Genera una frase corta invitando al plan.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      if (response.text) {
        setInputText(response.text.trim().replace(/^"|"$/g, ''));
      }
    } catch (error) {
      console.error("Plan failed", error);
    } finally {
      setIsGeneratingIcebreaker(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-brand-bg flex flex-col">
      {/* Header */}
      <header className="px-6 py-5 bg-brand-bg/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 text-white/40 hover:text-white transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 overflow-hidden border border-white/10">
              <img src={otherUser.photoURL} alt={otherUser.displayName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-white tracking-tight">{otherUser.displayName}</h3>
                {otherUser.subscriptionTier !== 'free' && (
                  <Shield className={`w-3 h-3 ${
                    otherUser.subscriptionTier === 'platinum' ? 'text-white' : 'text-brand-secondary'
                  }`} />
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-pulse" />
                <span className="text-[10px] font-black text-brand-accent uppercase tracking-widest">En línea</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowSafety(true)}
            className="p-2 bg-white/5 rounded-xl text-white/40 hover:text-brand-accent transition-colors"
          >
            <ShieldAlert size={20} />
          </button>
          <button className="p-2 bg-white/5 rounded-xl text-white/40 hover:text-white transition-colors">
            <MoreVertical size={20} />
          </button>
        </div>
      </header>

      {/* Match Expiration Warning */}
      <div className="px-6 py-2 bg-brand-accent/10 border-b border-brand-accent/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock size={12} className="text-brand-accent" />
          <span className="text-[8px] font-black text-brand-accent uppercase tracking-widest">El match expira en 24h si no hay charla</span>
        </div>
        <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">Deep Connect</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.map((m, idx) => {
          const isMe = m.senderId === user?.uid;
          return (
            <motion.div
              key={m.id || idx}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] px-6 py-4 rounded-3xl text-sm font-medium shadow-xl ${
                isMe 
                  ? 'bg-brand-accent text-brand-bg rounded-tr-none shadow-[0_10px_20px_rgba(34,211,238,0.2)]' 
                  : 'glass-card text-white rounded-tl-none'
              }`}>
                <p className="leading-relaxed">{m.text}</p>
                <p className={`text-[8px] mt-2 font-black uppercase tracking-widest ${isMe ? 'text-brand-bg/40' : 'text-white/20'}`}>
                  {format(new Date(m.createdAt), 'HH:mm', { locale: es })}
                </p>
              </div>
            </motion.div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <div className="p-6 bg-brand-bg/90 backdrop-blur-md border-t border-white/5">
        <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-2">
          <button 
            onClick={generateIcebreaker}
            disabled={isGeneratingIcebreaker}
            className="flex-shrink-0 px-4 py-2 bg-brand-accent/10 border border-brand-accent/20 rounded-xl text-[8px] font-black text-brand-accent uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-brand-accent/20 transition-all disabled:opacity-50"
          >
            <Zap size={10} />
            {isGeneratingIcebreaker ? '...' : '✨ Rompehielos'}
          </button>
          <button 
            onClick={reviveChat}
            disabled={isGeneratingIcebreaker}
            className="flex-shrink-0 px-4 py-2 bg-brand-secondary/10 border border-brand-secondary/20 rounded-xl text-[8px] font-black text-brand-secondary uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-brand-secondary/20 transition-all disabled:opacity-50"
          >
            <Logo size={10} />
            {isGeneratingIcebreaker ? '...' : '🔥 Rescatar Charla'}
          </button>
          <button 
            onClick={suggestPlan}
            disabled={isGeneratingIcebreaker}
            className="flex-shrink-0 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[8px] font-black text-white/40 uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/10 transition-all disabled:opacity-50"
          >
            <MapPin size={10} />
            {isGeneratingIcebreaker ? '...' : '📍 Sugerir Plan'}
          </button>
        </div>
        <form onSubmit={handleSend} className="flex gap-3">
          <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder="Envía un mensaje..."
            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-brand-accent focus:ring-1 focus:ring-brand-accent outline-none transition-all font-medium"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="w-14 h-14 bg-brand-accent text-brand-bg rounded-2xl flex items-center justify-center glow-button disabled:opacity-50"
          >
            <Send className="w-6 h-6" />
          </button>
        </form>
      </div>

      {/* Safety Center Modal */}
      <AnimatePresence>
        {showSafety && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-0 z-[70] flex items-end justify-center p-4 bg-brand-bg/80 backdrop-blur-sm"
          >
            <div className="w-full max-w-md glass-card rounded-[3rem] p-8 space-y-6 border border-white/10">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-black text-white uppercase tracking-tight">Centro de Seguridad</h3>
                <button onClick={() => setShowSafety(false)} className="text-white/40"><X size={24} /></button>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <button 
                  onClick={() => {
                    sendMessage("🚨 [ALERTA DE SEGURIDAD] He activado el botón de pánico. Por favor, mantén el respeto.");
                    setShowSafety(false);
                  }}
                  className="w-full p-5 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-4 group hover:bg-red-500/20 transition-all"
                >
                  <div className="p-3 bg-red-500 text-white rounded-xl shadow-lg shadow-red-500/40">
                    <ShieldAlert size={20} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-black text-white uppercase tracking-tight">Botón de Alerta</p>
                    <p className="text-[10px] font-bold text-red-500/60 uppercase">Notificar emergencia</p>
                  </div>
                </button>
                <button 
                  onClick={() => {
                    sendMessage(`📍 [CHECK-IN] Voy a quedar con ${otherUser.displayName}. Mi ubicación está compartida con mis contactos de confianza.`);
                    setShowSafety(false);
                  }}
                  className="w-full p-5 bg-brand-secondary/10 border border-brand-secondary/20 rounded-2xl flex items-center gap-4 group hover:bg-brand-secondary/20 transition-all"
                >
                  <div className="p-3 bg-brand-secondary text-brand-bg rounded-xl shadow-lg shadow-brand-secondary/40">
                    <MapPin size={20} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-black text-white uppercase tracking-tight">Check-in de Cita</p>
                    <p className="text-[10px] font-bold text-brand-secondary/60 uppercase">Compartir ubicación temporal</p>
                  </div>
                </button>
              </div>
              <button 
                onClick={() => setShowSafety(false)}
                className="w-full py-5 bg-white/5 text-white rounded-2xl font-black text-xs uppercase tracking-widest"
              >
                Cerrar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
