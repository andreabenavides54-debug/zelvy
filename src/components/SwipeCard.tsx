import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Logo } from './Logo';
import { Shield, Info, MapPin, Star, ArrowUp, ArrowDown, X, Trophy, Heart, GraduationCap, Dog, Dumbbell, Play, Pause, Volume2, Zap } from 'lucide-react';
import { UserProfile } from '../types';
import React, { useState, useMemo } from 'react';

interface CardProps {
  profile: UserProfile;
  onSwipe: (type: 'like' | 'pass' | 'super') => void | Promise<void>;
  isChemistryFirst?: boolean;
  mode?: 'fast' | 'deep';
  onShowTrust?: () => void;
  onShowCompatibility?: () => void;
}

export const SwipeCard: React.FC<CardProps> = ({ profile, onSwipe, isChemistryFirst, mode = 'fast', onShowTrust, onShowCompatibility }) => {
  const [showInfo, setShowInfo] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const y = useMotionValue(0);
  const rotate = useTransform(y, [-200, 200], [5, -5]);
  const opacity = useTransform(y, [-300, -200, 0, 200, 300], [0, 1, 1, 1, 0]);
  
  // Indicators
  const likeOpacity = useTransform(y, [-150, -50], [1, 0]);
  const passOpacity = useTransform(y, [50, 150], [0, 1]);

  const sparkScore = useMemo(() => Math.floor(Math.random() * 30) + 70, [profile.uid]);

  const distance = useMemo(() => Math.floor(Math.random() * 15) + 1, [profile.uid]);

  const handleDragEnd = (_: any, info: any) => {
    if (info.offset.y < -150) {
      onSwipe('like');
    } else if (info.offset.y > 150) {
      onSwipe('pass');
    }
  };

  return (
    <motion.div
      style={{ y, rotate, opacity }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
    >
      <div className="relative h-full w-full rounded-[2.5rem] overflow-hidden glass-card group">
        {/* Main Image */}
        <div className={`h-full w-full transition-all duration-700 ${isChemistryFirst ? 'blur-[80px] scale-150' : ''}`}>
          <img 
            src={profile.photoURL} 
            alt={profile.displayName} 
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
        </div>
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-bg via-transparent to-brand-bg/40 opacity-90" />

        {/* Indicators */}
        <motion.div 
          style={{ opacity: likeOpacity }}
          className="absolute top-12 left-1/2 -translate-x-1/2 border-4 border-brand-accent px-8 py-3 rounded-2xl rotate-[-10deg] z-30 pointer-events-none"
        >
          <span className="text-brand-accent text-5xl font-black tracking-widest uppercase">SPARK</span>
        </motion.div>

        <motion.div 
          style={{ opacity: passOpacity }}
          className="absolute bottom-32 left-1/2 -translate-x-1/2 border-4 border-white/20 px-8 py-3 rounded-2xl rotate-[10deg] z-30 pointer-events-none"
        >
          <span className="text-white/40 text-5xl font-black tracking-widest uppercase">SKIP</span>
        </motion.div>

        {/* Top Badges */}
        <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-20">
          <div className="flex flex-col gap-2">
            <div className="bg-brand-accent/20 backdrop-blur-md border border-brand-accent/30 px-4 py-1.5 rounded-full flex items-center gap-2">
              <div className="w-2 h-2 bg-brand-accent rounded-full animate-pulse" />
              <span className="text-brand-accent text-[10px] font-black uppercase tracking-widest">
                {profile.intent === 'serious' ? '💍 Serio' : 
                 profile.intent === 'today' ? '⚡ Hoy' : 
                 profile.intent === 'casual' ? '🔥 Casual' : '👋 Conectar'}
              </span>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full flex items-center gap-2">
              <Shield className={`w-3 h-3 ${profile.verificationLevel?.selfie ? 'text-brand-secondary' : 'text-white/40'}`} />
              <span className="text-white/80 text-[10px] font-black uppercase tracking-widest">
                {profile.verificationLevel?.selfie ? 'Verificado' : 'En Proceso'}
              </span>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <div className="bg-brand-secondary text-brand-bg px-4 py-2 rounded-2xl font-black text-xs glow-button cursor-pointer hover:scale-105 transition-transform" onClick={(e) => { e.stopPropagation(); onShowTrust?.(); }}>
              {profile.responseRate || 85}% RESPUESTA
            </div>
            {profile.qualityScore > 90 && (
              <div className="bg-white/10 backdrop-blur-md border border-white/10 px-3 py-1 rounded-xl flex items-center gap-2 cursor-pointer hover:bg-white/20 transition-colors" onClick={(e) => { e.stopPropagation(); onShowTrust?.(); }}>
                <Trophy size={10} className="text-brand-secondary" />
                <span className="text-[8px] font-black text-white uppercase tracking-widest">Conversador Real</span>
              </div>
            )}
          </div>
        </div>

        {/* Info Section */}
        <div className="absolute bottom-0 left-0 right-0 p-8 pt-20 z-10">
          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-4xl font-black text-white tracking-tighter">{profile.displayName}, {profile.age}</h3>
                {profile.subscriptionTier !== 'free' && (
                  <Shield className={`w-6 h-6 ${
                    profile.subscriptionTier === 'platinum' ? 'text-white' : 'text-brand-secondary'
                  }`} />
                )}
              </div>
              <p className="text-white/60 font-medium text-sm max-w-[80%] line-clamp-2">{profile.bio}</p>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowInfo(!showInfo);
              }}
              className="w-12 h-12 glass-card rounded-2xl flex items-center justify-center text-white/60 hover:text-white transition-colors"
            >
              <Info className="w-6 h-6" />
            </button>
          </div>

          {/* Audio Vibe Check */}
          {profile.audioURL && (
            <div className="mb-6">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (isPlayingAudio) {
                    audioRef.current?.pause();
                    setIsPlayingAudio(false);
                  } else {
                    if (!audioRef.current) {
                      audioRef.current = new Audio(profile.audioURL);
                      audioRef.current.onended = () => setIsPlayingAudio(false);
                    }
                    audioRef.current.play();
                    setIsPlayingAudio(true);
                  }
                }}
                className="w-full py-4 bg-brand-secondary/10 border border-brand-secondary/20 rounded-2xl flex items-center justify-center gap-3 group hover:bg-brand-secondary/20 transition-all"
              >
                {isPlayingAudio ? (
                  <Pause size={18} className="text-brand-secondary fill-current" />
                ) : (
                  <Play size={18} className="text-brand-secondary fill-current" />
                )}
                <span className="text-[10px] font-black text-brand-secondary uppercase tracking-widest">Escuchar Vibra</span>
                <div className="flex gap-0.5 items-center">
                  {[...Array(5)].map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-1 bg-brand-secondary rounded-full transition-all ${isPlayingAudio ? 'animate-bounce' : 'h-1 opacity-20'}`}
                      style={{ height: isPlayingAudio ? `${Math.random() * 12 + 4}px` : '4px', animationDelay: `${i * 0.1}s` }}
                    />
                  ))}
                </div>
              </button>
            </div>
          )}

          {/* Interests & Prompts Preview */}
          <div className="flex flex-wrap gap-2">
            {profile.prompts?.[0] && (
              <div className="w-full bg-brand-accent/10 border border-brand-accent/20 p-4 rounded-2xl mb-2">
                <p className="text-[8px] font-black text-brand-accent uppercase tracking-widest mb-1">{profile.prompts[0].question}</p>
                <p className="text-xs font-bold text-white italic">"{profile.prompts[0].answer}"</p>
              </div>
            )}
            <span className="px-4 py-1.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black text-white/40 uppercase tracking-widest flex items-center gap-1.5">
              {profile.lifestyle?.socialEnergy === 'extrovert' ? '🌟 Extrovertido' : 
               profile.lifestyle?.socialEnergy === 'introvert' ? '🌙 Calmado' : '⚖️ Equilibrado'}
            </span>
            {profile.hobbies?.slice(0, 1).map(hobby => (
              <span key={hobby} className="px-4 py-1.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black text-white/40 uppercase tracking-widest">
                {hobby}
              </span>
            ))}
          </div>
        </div>

        {/* Detailed Info Overlay */}
        <AnimatePresence>
          {showInfo && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="absolute inset-0 z-40 glass-card p-8 flex flex-col overflow-y-auto custom-scrollbar"
            >
              <button 
                onClick={() => setShowInfo(false)}
                className="self-end p-2 text-white/40 hover:text-white mb-8 sticky top-0 bg-brand-bg/80 backdrop-blur-md rounded-full z-10"
              >
                <X className="w-8 h-8" />
              </button>
              
              <div className="flex items-center gap-6 mb-8">
                <div className="flex flex-col items-center gap-2 cursor-pointer hover:bg-white/10 p-2 rounded-xl transition-colors" onClick={(e) => { e.stopPropagation(); onShowTrust?.(); }}>
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                    <Volume2 className="w-6 h-6 text-brand-secondary" />
                  </div>
                  <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">Intención</span>
                  <span className="text-sm font-black text-white">{profile.qualityScore}%</span>
                </div>
                <div className="w-px h-12 bg-white/5" />
                <div className="flex flex-col items-center gap-2 cursor-pointer hover:bg-white/10 p-2 rounded-xl transition-colors" onClick={(e) => { e.stopPropagation(); onShowCompatibility?.(); }}>
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                    <Zap className="w-6 h-6 text-brand-accent" />
                  </div>
                  <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">Sincro</span>
                  <span className="text-sm font-black text-white">{sparkScore}%</span>
                </div>
                <div className="w-px h-12 bg-white/5" />
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                    <Heart className="w-6 h-6 text-brand-accent" />
                  </div>
                  <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">Busca</span>
                  <span className="text-sm font-black text-white">
                    {profile.lookingFor === 'serious' ? '💍' : 
                     profile.lookingFor === 'friendship' ? '👋' : 
                     profile.lookingFor === 'casual' ? '🔥' : '🤔'}
                  </span>
                </div>
              </div>

              {/* Lifestyle & Education */}
              <div className="grid grid-cols-2 gap-3 mb-8">
                {profile.education && (
                  <div className="flex items-center gap-3 bg-white/5 p-3 rounded-2xl border border-white/5">
                    <GraduationCap className="w-4 h-4 text-brand-secondary" />
                    <span className="text-[10px] font-bold text-white/60 truncate">{profile.education}</span>
                  </div>
                )}
                {profile.hasPets && (
                  <div className="flex items-center gap-3 bg-white/5 p-3 rounded-2xl border border-white/5">
                    <Dog className="w-4 h-4 text-brand-accent" />
                    <span className="text-[10px] font-bold text-white/60">Tengo mascotas</span>
                  </div>
                )}
                {profile.exercise && profile.exercise !== 'never' && (
                  <div className="flex items-center gap-3 bg-white/5 p-3 rounded-2xl border border-white/5">
                    <Dumbbell className="w-4 h-4 text-brand-secondary" />
                    <span className="text-[10px] font-bold text-white/60">
                      {profile.exercise === 'often' ? 'Deportista' : 'Activo'}
                    </span>
                  </div>
                )}
              </div>

              <h4 className="text-brand-accent font-black text-xs uppercase tracking-[0.3em] mb-4">Ficha de Datos</h4>
              <div className="space-y-6">
                <div>
                  <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-2">Biografía Completa</p>
                  <p className="text-white text-lg font-medium leading-relaxed">{profile.bio}</p>
                </div>
                
                <div>
                  <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-3">Intereses y Pasiones</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.hobbies?.map(hobby => (
                      <span key={hobby} className="px-5 py-2 bg-brand-accent/10 border border-brand-accent/20 rounded-2xl text-xs font-black text-brand-accent uppercase tracking-widest">
                        {hobby}
                      </span>
                    ))}
                    {profile.interests?.filter(i => !profile.hobbies?.includes(i)).map(interest => (
                      <span key={interest} className="px-5 py-2 bg-white/5 border border-white/10 rounded-2xl text-xs font-black text-white/40 uppercase tracking-widest">
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5">
                  <div className="flex items-center gap-4 text-white/60">
                    <Logo size={20} />
                    <span className="text-sm font-bold">Buscando flechazos reales</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
