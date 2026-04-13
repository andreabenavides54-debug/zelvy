import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from './Logo';
import { VerificationModal } from './VerificationModal';
import { Camera, MapPin, Users, Heart, Dog, Dumbbell, GraduationCap, ShieldAlert, Check, Plus, X } from 'lucide-react';
import { db, auth } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/errorHandlers';

interface ProfileSetupProps {
  onComplete: () => void;
}

export function ProfileSetup({ onComplete }: ProfileSetupProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    displayName: auth.currentUser?.displayName || '',
    age: 25,
    bio: '',
    gender: 'male' as 'male' | 'female' | 'other',
    orientation: 'hetero',
    interestedIn: 'female' as 'male' | 'female' | 'everyone',
    lookingFor: 'serious' as 'friendship' | 'serious' | 'casual' | 'not_sure',
    hasPets: false,
    exercise: 'sometimes' as 'often' | 'sometimes' | 'never',
    education: '',
    hobbies: [] as string[],
    blockedContacts: [] as string[],
    blockedPhoneNumbers: [] as string[],
    photoURL: auth.currentUser?.photoURL || `https://picsum.photos/seed/${auth.currentUser?.uid}/400/600`,
    // New fields
    intent: 'dating' as any,
    prompts: [
      { question: 'Mi plan ideal conmigo es...', answer: '' },
      { question: 'Mi mayor "green flag" es...', answer: '' },
      { question: 'Algo que me hace reír mucho...', answer: '' }
    ],
    lifestyle: {
      socialEnergy: 'ambivert' as any,
      communication: 'text' as any,
      pace: 'fast' as any,
      values: [] as string[]
    },
    isAvailableToday: false,
    verificationLevel: { selfie: false, voice: false, intent: true },
    audioURL: ''
  });

  const [newContact, setNewContact] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const [showVerification, setShowVerification] = useState<'selfie' | 'voice' | null>(null);

  const handleComplete = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    
    try {
      let location = { lat: 40.4168, lng: -3.7038 }; // Default Madrid
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      } catch (e) {
        console.warn("Could not get location, using default");
      }

      const profileData = {
        uid: auth.currentUser.uid,
        email: auth.currentUser.email || '',
        phoneNumber: auth.currentUser.phoneNumber || '',
        ...formData,
        interests: formData.hobbies,
        subscriptionTier: 'free',
        superLikesCount: 5,
        responseRate: 100,
        qualityScore: 100,
        location,
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'users', auth.currentUser.uid), profileData);
      onComplete();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser.uid}`);
    } finally {
      setLoading(false);
    }
  };

  const lookingForOptions = [
    { id: 'serious', label: 'Relación Seria', icon: '💍' },
    { id: 'friendship', label: 'Amistad', icon: '👋' },
    { id: 'casual', label: 'Algo Casual', icon: '🔥' },
    { id: 'not_sure', label: 'No lo sé aún', icon: '🤔' }
  ];

  const hobbyOptions = ['Música', 'Cine', 'Viajes', 'Deporte', 'Arte', 'Cocina', 'Gaming', 'Lectura', 'Baile', 'Fotografía'];

  const totalSteps = 11;

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-6 py-12">
      <div className="w-full max-w-md glass-card rounded-[2.5rem] p-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-brand-accent/10 to-transparent" />
        
        <div className="text-center mb-10 relative z-10">
          <Logo size={48} className="mx-auto mb-4" />
          <h2 className="text-3xl font-black text-white tracking-tight uppercase">Tu Perfil Zelvy</h2>
          <p className="text-[10px] font-black text-brand-accent/60 uppercase tracking-[0.2em] mt-1">Real chemistry starts here</p>
          <div className="flex justify-center gap-1.5 mt-6">
            {[...Array(totalSteps)].map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all ${step === i + 1 ? 'w-6 bg-brand-accent' : 'w-1.5 bg-white/10'}`} />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Nombre Público</label>
                <input
                  type="text"
                  value={formData.displayName}
                  onChange={e => setFormData({ ...formData, displayName: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-brand-accent focus:ring-1 focus:ring-brand-accent outline-none transition-all font-medium"
                  placeholder="¿Cómo te llaman?"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Edad</label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={e => setFormData({ ...formData, age: parseInt(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-brand-accent focus:ring-1 focus:ring-brand-accent outline-none transition-all font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Género</label>
                  <select
                    value={formData.gender}
                    onChange={e => setFormData({ ...formData, gender: e.target.value as any })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-brand-accent focus:ring-1 focus:ring-brand-accent outline-none transition-all font-medium appearance-none"
                  >
                    <option value="male">Hombre</option>
                    <option value="female">Mujer</option>
                    <option value="other">Otro</option>
                  </select>
                </div>
              </div>
              <button onClick={() => setStep(2)} disabled={!formData.displayName} className="w-full py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest glow-button disabled:opacity-50 transition-all">Siguiente</button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Orientación Sexual</label>
                <select
                  value={formData.orientation}
                  onChange={e => setFormData({ ...formData, orientation: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-brand-accent focus:ring-1 focus:ring-brand-accent outline-none transition-all font-medium appearance-none"
                >
                  <option value="hetero">Heterosexual</option>
                  <option value="gay">Gay</option>
                  <option value="lesbian">Lesbiana</option>
                  <option value="bisexual">Bisexual</option>
                  <option value="pansexual">Pansexual</option>
                  <option value="asexual">Asexual</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">¿A quién quieres conocer?</label>
                <div className="grid grid-cols-3 gap-2">
                  {['male', 'female', 'everyone'].map((pref) => (
                    <button
                      key={pref}
                      onClick={() => setFormData({ ...formData, interestedIn: pref as any })}
                      className={`py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${
                        formData.interestedIn === pref ? 'border-brand-accent bg-brand-accent/10 text-brand-accent' : 'border-white/5 text-white/40'
                      }`}
                    >
                      {pref === 'male' ? 'Hombres' : pref === 'female' ? 'Mujeres' : 'Todos'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setStep(1)} className="flex-1 py-5 glass-card text-white rounded-2xl font-black text-xs uppercase tracking-widest">Atrás</button>
                <button onClick={() => setStep(3)} className="flex-1 py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest">Siguiente</button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">¿Qué intención tienes hoy?</label>
              <div className="grid grid-cols-1 gap-3">
                {[
                  { id: 'serious', label: 'Relación Seria', icon: '💍' },
                  { id: 'dating', label: 'Conocer Gente', icon: '👋' },
                  { id: 'casual', label: 'Citas Casuales', icon: '🔥' },
                  { id: 'friendship', label: 'Amistad con Química', icon: '🧪' },
                  { id: 'today', label: 'Salir Hoy', icon: '⚡' },
                  { id: 'talk_first', label: 'Hablar Primero', icon: '💬' }
                ].map(option => (
                  <button
                    key={option.id}
                    onClick={() => setFormData({ ...formData, intent: option.id as any })}
                    className={`w-full p-5 rounded-2xl border-2 text-left transition-all flex items-center justify-between ${
                      formData.intent === option.id ? 'border-brand-accent bg-brand-accent/10' : 'border-white/5 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <span className="text-white font-bold">{option.label}</span>
                    <span className="text-2xl">{option.icon}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-4">
                <button onClick={() => setStep(2)} className="flex-1 py-5 glass-card text-white rounded-2xl font-black text-xs uppercase tracking-widest">Atrás</button>
                <button onClick={() => setStep(4)} className="flex-1 py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest">Siguiente</button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">¿Tienes mascotas?</label>
                  <div className="flex gap-4">
                    <button onClick={() => setFormData({ ...formData, hasPets: true })} className={`flex-1 py-4 rounded-xl border-2 font-black text-[10px] uppercase tracking-widest ${formData.hasPets ? 'border-brand-accent bg-brand-accent/10 text-brand-accent' : 'border-white/5 text-white/40'}`}>Sí 🐶</button>
                    <button onClick={() => setFormData({ ...formData, hasPets: false })} className={`flex-1 py-4 rounded-xl border-2 font-black text-[10px] uppercase tracking-widest ${!formData.hasPets ? 'border-brand-accent bg-brand-accent/10 text-brand-accent' : 'border-white/5 text-white/40'}`}>No</button>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">¿Haces ejercicio?</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['often', 'sometimes', 'never'].map((ex) => (
                      <button key={ex} onClick={() => setFormData({ ...formData, exercise: ex as any })} className={`py-4 rounded-xl border-2 font-black text-[10px] uppercase tracking-widest ${formData.exercise === ex ? 'border-brand-accent bg-brand-accent/10 text-brand-accent' : 'border-white/5 text-white/40'}`}>
                        {ex === 'often' ? 'Mucho' : ex === 'sometimes' ? 'A veces' : 'Nunca'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">¿Estudias?</label>
                  <input
                    type="text"
                    value={formData.education}
                    onChange={e => setFormData({ ...formData, education: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-brand-accent focus:ring-1 focus:ring-brand-accent outline-none transition-all font-medium"
                    placeholder="Ej: Universidad, Grado..."
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setStep(3)} className="flex-1 py-5 glass-card text-white rounded-2xl font-black text-xs uppercase tracking-widest">Atrás</button>
                <button onClick={() => setStep(5)} className="flex-1 py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest">Siguiente</button>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Tus Hobbies (Máx 5)</label>
              <div className="flex flex-wrap gap-2">
                {hobbyOptions.map(hobby => (
                  <button
                    key={hobby}
                    onClick={() => {
                      if (formData.hobbies.includes(hobby)) {
                        setFormData({ ...formData, hobbies: formData.hobbies.filter(h => h !== hobby) });
                      } else if (formData.hobbies.length < 5) {
                        setFormData({ ...formData, hobbies: [...formData.hobbies, hobby] });
                      }
                    }}
                    className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border-2 transition-all ${
                      formData.hobbies.includes(hobby) ? 'border-brand-accent bg-brand-accent text-brand-bg' : 'border-white/5 text-white/40'
                    }`}
                  >
                    {hobby}
                  </button>
                ))}
              </div>
              <div className="flex gap-4">
                <button onClick={() => setStep(4)} className="flex-1 py-5 glass-card text-white rounded-2xl font-black text-xs uppercase tracking-widest">Atrás</button>
                <button onClick={() => setStep(6)} className="flex-1 py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest">Siguiente</button>
              </div>
            </motion.div>
          )}

          {step === 6 && (
            <motion.div key="step6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Prueba de Vibra (Prompts)</label>
              <div className="space-y-4">
                {formData.prompts.map((p, i) => (
                  <div key={i} className="space-y-2">
                    <p className="text-[10px] font-bold text-brand-accent uppercase">{p.question}</p>
                    <input
                      type="text"
                      value={p.answer}
                      onChange={e => {
                        const newPrompts = [...formData.prompts];
                        newPrompts[i].answer = e.target.value;
                        setFormData({ ...formData, prompts: newPrompts });
                      }}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-brand-accent outline-none"
                      placeholder="Tu respuesta..."
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-4">
                <button onClick={() => setStep(5)} className="flex-1 py-5 glass-card text-white rounded-2xl font-black text-xs uppercase tracking-widest">Atrás</button>
                <button onClick={() => setStep(7)} className="flex-1 py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest">Siguiente</button>
              </div>
            </motion.div>
          )}

          {step === 7 && (
            <motion.div key="step7" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Compatibilidad Viva</label>
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-bold text-white/40 mb-2 uppercase">Energía Social</p>
                  <div className="grid grid-cols-3 gap-2">
                    {['introvert', 'ambivert', 'extrovert'].map(e => (
                      <button
                        key={e}
                        onClick={() => setFormData({ ...formData, lifestyle: { ...formData.lifestyle, socialEnergy: e as any } })}
                        className={`py-3 rounded-xl border-2 text-[10px] font-black uppercase ${formData.lifestyle.socialEnergy === e ? 'border-brand-accent bg-brand-accent/10 text-brand-accent' : 'border-white/5 text-white/40'}`}
                      >
                        {e === 'introvert' ? 'Intro' : e === 'ambivert' ? 'Ambi' : 'Extro'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-white/40 mb-2 uppercase">Comunicación</p>
                  <div className="grid grid-cols-3 gap-2">
                    {['text', 'call', 'in_person'].map(c => (
                      <button
                        key={c}
                        onClick={() => setFormData({ ...formData, lifestyle: { ...formData.lifestyle, communication: c as any } })}
                        className={`py-3 rounded-xl border-2 text-[10px] font-black uppercase ${formData.lifestyle.communication === c ? 'border-brand-accent bg-brand-accent/10 text-brand-accent' : 'border-white/5 text-white/40'}`}
                      >
                        {c === 'text' ? 'Chat' : c === 'call' ? 'Llamada' : 'Cara a Cara'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setStep(6)} className="flex-1 py-5 glass-card text-white rounded-2xl font-black text-xs uppercase tracking-widest">Atrás</button>
                <button onClick={() => setStep(8)} className="flex-1 py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest">Siguiente</button>
              </div>
            </motion.div>
          )}

          {step === 8 && (
            <motion.div key="step8" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="text-center mb-6">
                <ShieldAlert className="w-12 h-12 text-brand-secondary mx-auto mb-4" />
                <h3 className="text-xl font-black text-white uppercase tracking-tight">Verificación Atractiva</h3>
                <p className="text-white/40 text-xs font-medium mt-2 leading-relaxed">
                  Los perfiles verificados tienen un 80% más de éxito.
                </p>
              </div>
              <div className="space-y-4">
                <button 
                  onClick={() => setShowVerification('selfie')}
                  className={`w-full p-4 border rounded-2xl flex items-center justify-between group transition-all ${formData.verificationLevel.selfie ? 'bg-brand-secondary/10 border-brand-secondary' : 'bg-white/5 border-white/10 hover:border-brand-secondary'}`}
                >
                  <div className="flex items-center gap-3">
                    <Camera className={formData.verificationLevel.selfie ? 'text-brand-secondary' : 'text-white/40'} />
                    <span className="text-sm font-bold text-white">Verificar con Selfie</span>
                  </div>
                  <Check className={formData.verificationLevel.selfie ? 'text-brand-secondary' : 'text-white/10 group-hover:text-brand-secondary'} />
                </button>
                <button 
                  onClick={() => setShowVerification('voice')}
                  className={`w-full p-4 border rounded-2xl flex items-center justify-between group transition-all ${formData.verificationLevel.voice ? 'bg-brand-secondary/10 border-brand-secondary' : 'bg-white/5 border-white/10 hover:border-brand-secondary'}`}
                >
                  <div className="flex items-center gap-3">
                    <Logo size={20} className={formData.verificationLevel.voice ? '' : 'grayscale group-hover:grayscale-0'} />
                    <span className="text-sm font-bold text-white">Verificar Voz</span>
                  </div>
                  <Check className={formData.verificationLevel.voice ? 'text-brand-secondary' : 'text-white/10 group-hover:text-brand-secondary'} />
                </button>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setStep(7)} className="flex-1 py-5 glass-card text-white rounded-2xl font-black text-xs uppercase tracking-widest">Atrás</button>
                <button onClick={() => setStep(9)} className="flex-1 py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest">Siguiente</button>
              </div>
            </motion.div>
          )}

          {step === 9 && (
            <motion.div key="step9" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="text-center mb-6">
                <Logo size={48} className="mx-auto mb-4 animate-pulse text-brand-secondary" />
                <h3 className="text-xl font-black text-white uppercase tracking-tight">Vibe Check: Audio</h3>
                <p className="text-white/40 text-xs font-medium mt-2 leading-relaxed">
                  Graba un audio corto (5-10s) para que escuchen tu voz. Humaniza tu perfil.
                </p>
              </div>
              
              <div 
                onClick={() => setShowVerification('voice')}
                className="p-10 bg-white/5 border-2 border-dashed border-white/10 rounded-[2.5rem] flex flex-col items-center justify-center gap-6 group hover:border-brand-secondary transition-all cursor-pointer"
              >
                <div className="w-20 h-20 bg-brand-secondary/10 rounded-full flex items-center justify-center text-brand-secondary group-hover:scale-110 transition-transform">
                  <Logo size={32} />
                </div>
                <div className="text-center">
                  <p className="text-sm font-black text-white uppercase tracking-widest">Toca para Grabar</p>
                  <p className="text-[10px] font-bold text-white/20 uppercase mt-1">Sigue las instrucciones</p>
                </div>
              </div>

              {formData.audioURL && (
                <div className="flex items-center gap-4 p-4 bg-brand-secondary/10 rounded-2xl border border-brand-secondary/20">
                  <div className="w-2 h-2 bg-brand-secondary rounded-full animate-pulse" />
                  <span className="text-[10px] font-black text-brand-secondary uppercase tracking-widest">Audio Grabado Correctamente</span>
                </div>
              )}

              <div className="flex gap-4">
                <button onClick={() => setStep(8)} className="flex-1 py-5 glass-card text-white rounded-2xl font-black text-xs uppercase tracking-widest">Atrás</button>
                <button 
                  onClick={() => {
                    if (!formData.audioURL) {
                      setFormData({ ...formData, audioURL: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' });
                    }
                    setStep(10);
                  }} 
                  className="flex-1 py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest"
                >
                  Siguiente
                </button>
              </div>
            </motion.div>
          )}

          {step === 10 && (
            <motion.div key="step10" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3">Tu Biografía y Foto</label>
                <textarea
                  value={formData.bio}
                  onChange={e => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white h-32 resize-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent outline-none transition-all font-medium mb-6"
                  placeholder="Cuéntanos algo sobre ti..."
                />
                <div className="text-center">
                  <div className="relative inline-block">
                    <div className="w-32 h-32 rounded-[2rem] overflow-hidden border-4 border-brand-accent/20 shadow-2xl">
                      <img src={formData.photoURL} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <button onClick={() => setFormData({ ...formData, photoURL: `https://picsum.photos/seed/${Math.random()}/400/600` })} className="absolute -bottom-2 -right-2 bg-brand-accent text-brand-bg p-2 rounded-xl shadow-2xl"><Camera size={16} /></button>
                  </div>
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setStep(9)} className="flex-1 py-5 glass-card text-white rounded-2xl font-black text-xs uppercase tracking-widest">Atrás</button>
                <button onClick={() => setStep(11)} className="flex-1 py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest">Siguiente</button>
              </div>
            </motion.div>
          )}

          {step === 11 && (
            <motion.div key="step11" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="text-center mb-6">
                <ShieldAlert className="w-12 h-12 text-brand-accent mx-auto mb-4" />
                <h3 className="text-xl font-black text-white uppercase tracking-tight">Evitar conocidos</h3>
                <p className="text-white/40 text-xs font-medium mt-2 leading-relaxed">
                  ¿Quieres evitar ver a alguien que conoces? Añade sus correos o números de teléfono.
                </p>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-[8px] font-black uppercase tracking-widest text-white/20">Por Email</label>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={newContact}
                      onChange={e => setNewContact(e.target.value)}
                      className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white focus:border-brand-accent outline-none text-sm"
                      placeholder="email@ejemplo.com"
                    />
                    <button
                      onClick={() => {
                        if (newContact && !formData.blockedContacts.includes(newContact)) {
                          setFormData({ ...formData, blockedContacts: [...formData.blockedContacts, newContact] });
                          setNewContact('');
                        }
                      }}
                      className="p-3 bg-brand-accent text-brand-bg rounded-2xl"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[8px] font-black uppercase tracking-widest text-white/20">Por Teléfono</label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={newPhone}
                      onChange={e => setNewPhone(e.target.value)}
                      className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white focus:border-brand-accent outline-none text-sm"
                      placeholder="+34 600 000 000"
                    />
                    <button
                      onClick={() => {
                        if (newPhone && !formData.blockedPhoneNumbers.includes(newPhone)) {
                          setFormData({ ...formData, blockedPhoneNumbers: [...formData.blockedPhoneNumbers, newPhone] });
                          setNewPhone('');
                        }
                      }}
                      className="p-3 bg-brand-secondary text-brand-bg rounded-2xl"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                </div>
                
                <div className="max-h-32 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                  {formData.blockedContacts.map(contact => (
                    <div key={contact} className="flex items-center justify-between bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                      <span className="text-xs text-white/60 font-medium">{contact}</span>
                      <button onClick={() => setFormData({ ...formData, blockedContacts: formData.blockedContacts.filter(c => c !== contact) })} className="text-red-400"><X size={14} /></button>
                    </div>
                  ))}
                  {formData.blockedPhoneNumbers.map(phone => (
                    <div key={phone} className="flex items-center justify-between bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                      <span className="text-xs text-brand-secondary font-medium">{phone}</span>
                      <button onClick={() => setFormData({ ...formData, blockedPhoneNumbers: formData.blockedPhoneNumbers.filter(c => c !== phone) })} className="text-red-400"><X size={14} /></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={() => setStep(10)} className="flex-1 py-5 glass-card text-white rounded-2xl font-black text-xs uppercase tracking-widest">Atrás</button>
                <button onClick={handleComplete} disabled={loading} className="flex-1 py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-xs uppercase tracking-widest glow-button disabled:opacity-50">
                  {loading ? 'Sincronizando...' : 'Finalizar'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showVerification && (
            <VerificationModal
              type={showVerification}
              onClose={() => setShowVerification(null)}
              onComplete={() => {
                if (showVerification === 'selfie') {
                  setFormData({ ...formData, verificationLevel: { ...formData.verificationLevel, selfie: true } });
                } else {
                  setFormData({ 
                    ...formData, 
                    verificationLevel: { ...formData.verificationLevel, voice: true },
                    audioURL: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
                  });
                }
                setShowVerification(null);
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
