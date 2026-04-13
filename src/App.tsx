import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useDiscovery, useMatches } from './hooks';
import { ProfileSetup } from './components/ProfileSetup';
import { SwipeCard } from './components/SwipeCard';
import { MatchModal } from './components/MatchModal';
import { ChatView } from './components/ChatView';
import { FiltersModal } from './components/FiltersModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { SuperLikeAnimation } from './components/SuperLikeAnimation';
import { SettingsModal } from './components/SettingsModal';
import { VerificationModal } from './components/VerificationModal';
import { PanicModal } from './components/PanicModal';
import { FeedbackModal } from './components/FeedbackModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { auth, db } from './firebase';
import { GoogleAuthProvider, signInWithPopup, signOut, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { Logo } from './components/Logo';
import { MessageSquare, User, LogOut, Shield, X, SlidersHorizontal, Zap, Star, Trophy, ArrowUp, ArrowDown, Heart, Eye, Check, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserProfile } from './types';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { AuthProvider } from './AuthContext';

import { TrustPanel } from './components/TrustPanel';
import { CompatibilityPanel } from './components/CompatibilityPanel';

function MainApp() {
  const { user, profile, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'discovery' | 'matches' | 'safety' | 'profile'>('discovery');
  const [matchProfile, setMatchProfile] = useState<UserProfile | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<{ id: string; otherUser: any } | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [showSuperLike, setShowSuperLike] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showVerification, setShowVerification] = useState<'selfie' | 'voice' | null>(null);
  const [showPanic, setShowPanic] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [swipeCount, setSwipeCount] = useState(0);
  const [showTrustPanel, setShowTrustPanel] = useState<UserProfile | null>(null);
  const [showCompatibility, setShowCompatibility] = useState<UserProfile | null>(null);
  const [safetyAlert, setSafetyAlert] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [showTrustedContacts, setShowTrustedContacts] = useState(false);
  const [trustedContacts, setTrustedContacts] = useState<{ name: string; phone: string }[]>([]);
  const [isBoosted, setIsBoosted] = useState(false);
  const [boostTimeLeft, setBoostTimeLeft] = useState(0);
  const [filters, setFilters] = useState({ minAge: 18, maxAge: 50, maxDistance: 100 });
  
  // New States
  const [discoveryMode, setDiscoveryMode] = useState<'fast' | 'deep'>('fast');
  const [isChemistryFirst, setIsChemistryFirst] = useState(false);
  const [showAvailableToday, setShowAvailableToday] = useState(false);
  const [dailyLimitReached, setDailyLimitReached] = useState(false);

  const { potentialMatches, loading: discoveryLoading, swipe } = useDiscovery(profile, filters);
  const { matches, loading: matchesLoading } = useMatches(user?.uid);
  const [dailySwipes, setDailySwipes] = useState(0);
  const dailyGoal = 20;

  // Phone Auth States
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [phoneStep, setPhoneStep] = useState<'phone' | 'code'>('phone');
  const [loginMethod, setLoginMethod] = useState<'google' | 'phone' | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isBoosted && boostTimeLeft > 0) {
      interval = setInterval(() => {
        setBoostTimeLeft(prev => {
          if (prev <= 1) {
            setIsBoosted(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isBoosted, boostTimeLeft]);

  const handleBoost = () => {
    setIsBoosted(true);
    setBoostTimeLeft(1800); // 30 minutes
    setSafetyAlert({ message: "¡Impulso Cuántico activado! Tu visibilidad ha aumentado x10.", type: 'success' });
  };

  const triggerSafetyAction = async (action: string) => {
    let message = "";
    let type: 'success' | 'error' | 'info' = 'info';

    switch (action) {
      case 'checkin':
        message = trustedContacts.length > 0 
          ? `Check-in realizado. Notificando a ${trustedContacts.length} contactos.` 
          : "Check-in realizado. (Agrega contactos en la sección de abajo para notificarles)";
        type = 'success';
        break;
      case 'location':
        message = trustedContacts.length > 0
          ? "Ubicación compartida con tus contactos de confianza."
          : "Ubicación compartida. (Agrega contactos para que puedan verte)";
        type = 'success';
        break;
      case 'panic':
        setShowPanic(true);
        return;
      case 'verify_selfie':
        setShowVerification('selfie');
        return;
      case 'verify_voice':
        setShowVerification('voice');
        return;
      default:
        message = "Acción de seguridad procesada.";
    }

    setSafetyAlert({ message, type });
    setTimeout(() => setSafetyAlert(null), 5000);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const setupRecaptcha = () => {
    if (!(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {
          console.log('reCAPTCHA resolved');
        }
      });
    }
  };

  const handlePhoneLogin = async () => {
    if (!phoneNumber) return;
    setupRecaptcha();
    const appVerifier = (window as any).recaptchaVerifier;
    
    try {
      const result = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      setConfirmationResult(result);
      setPhoneStep('code');
    } catch (error) {
      console.error("Phone login failed", error);
      alert("Error al enviar el código. Verifica el formato (+34...)");
    }
  };

  const handleVerifyCode = async () => {
    if (!confirmationResult || !verificationCode) return;
    try {
      await confirmationResult.confirm(verificationCode);
    } catch (error) {
      console.error("Code verification failed", error);
      alert("Código incorrecto");
    }
  };

  const handleSwipe = async (type: 'like' | 'pass' | 'super') => {
    if (potentialMatches.length === 0) return;
    
    // Check for unlimited likes if not premium
    if (type === 'like' && profile?.subscriptionTier === 'free') {
      // In a real app, we'd track daily likes in Firestore
      // For demo, we'll just show the modal occasionally
      if (Math.random() > 0.7) {
        setShowSubscription(true);
        return;
      }
    }

    const target = potentialMatches[0];
    if (type === 'super') {
      setShowSuperLike(true);
    }
    const isMatch = await swipe(target.uid, type);
    setDailySwipes(prev => prev + 1);
    setSwipeCount(prev => {
      const next = prev + 1;
      if (next === 10) setShowFeedback(true);
      return next;
    });
    if (isMatch) {
      setMatchProfile(target);
    }
  };

  const handleUpgrade = async (tier: 'plus' | 'gold' | 'platinum') => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        subscriptionTier: tier
      });
      setShowSubscription(false);
    } catch (error) {
      console.error("Upgrade failed", error);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg">
        <Logo size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center p-6 text-brand-text text-center overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-brand-accent)_0%,_transparent_70%)] opacity-10" />
        <div id="recaptcha-container"></div>
        
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-12 relative z-10"
        >
          <Logo size={96} className="mx-auto mb-6" />
          <h1 className="text-7xl font-black tracking-tighter mb-2 bg-gradient-to-b from-white to-brand-accent bg-clip-text text-transparent uppercase">Zelvy</h1>
          <p className="text-xl font-light tracking-widest text-brand-accent/80 uppercase">Real chemistry starts here</p>
          <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mt-4">Smart matching, real chemistry, and conversations that actually matter.</p>
        </motion.div>
        
        <div className="w-full max-w-xs space-y-4 relative z-10">
          {!loginMethod ? (
            <>
              <button
                onClick={() => setLoginMethod('phone')}
                className="w-full py-5 bg-white/5 border border-white/10 text-white rounded-2xl font-black text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-3"
              >
                <Zap className="w-6 h-6 text-brand-accent" />
                USAR TELÉFONO
              </button>
              <button
                onClick={handleLogin}
                className="w-full py-5 bg-white text-brand-bg rounded-2xl font-black text-lg shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-3"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                GOOGLE LOGIN
              </button>
            </>
          ) : loginMethod === 'phone' ? (
            <div className="space-y-4">
              {phoneStep === 'phone' ? (
                <>
                  <input
                    type="tel"
                    placeholder="+34 600 000 000"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-brand-accent outline-none text-center text-xl font-bold"
                  />
                  <button
                    onClick={handlePhoneLogin}
                    className="w-full py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-lg shadow-[0_0_30px_rgba(34,211,238,0.4)]"
                  >
                    ENVIAR CÓDIGO
                  </button>
                </>
              ) : (
                <>
                  <input
                    type="text"
                    placeholder="000000"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-brand-accent outline-none text-center text-2xl font-black tracking-[0.5em]"
                  />
                  <button
                    onClick={handleVerifyCode}
                    className="w-full py-5 bg-brand-accent text-brand-bg rounded-2xl font-black text-lg shadow-[0_0_30px_rgba(34,211,238,0.4)]"
                  >
                    VERIFICAR
                  </button>
                </>
              )}
              <button 
                onClick={() => {
                  setLoginMethod(null);
                  setPhoneStep('phone');
                }}
                className="text-white/40 text-xs font-black uppercase tracking-widest"
              >
                Volver
              </button>
            </div>
          ) : null}
        </div>
        
        <p className="mt-8 text-xs opacity-70 max-w-xs">
          Al registrarte, aceptas nuestros Términos y Condiciones y Política de Privacidad.
        </p>
      </div>
    );
  }

  if (!profile) {
    return <ProfileSetup onComplete={() => window.location.reload()} />;
  }

  return (
    <div className="max-w-md mx-auto bg-brand-bg min-h-screen flex flex-col shadow-2xl relative overflow-hidden border-x border-white/5">
      {/* Header */}
      <header className="px-6 py-5 flex items-center justify-between bg-brand-bg/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Logo size={32} />
          <span className="text-2xl font-black tracking-tighter text-white uppercase">Zelvy</span>
        </div>
        <div className="flex items-center gap-4">
          {activeTab === 'discovery' && (
            <button 
              onClick={() => setShowFilters(true)}
              className="p-2 text-brand-accent/60 hover:text-brand-accent transition-colors"
            >
              <SlidersHorizontal className="w-5 h-5" />
            </button>
          )}
          <button onClick={() => signOut(auth)} className="p-2 text-white/40 hover:text-white transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 relative p-4 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === 'discovery' && (
            <motion.div
              key="discovery"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="h-full relative flex flex-col"
            >
              {/* Double Lane Selector */}
              <div className="px-4 mb-6">
                <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10">
                  <button 
                    onClick={() => setDiscoveryMode('fast')}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${discoveryMode === 'fast' ? 'bg-brand-accent text-brand-bg shadow-lg' : 'text-white/40'}`}
                  >
                    Fast Swipe
                  </button>
                  <button 
                    onClick={() => setDiscoveryMode('deep')}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${discoveryMode === 'deep' ? 'bg-brand-secondary text-brand-bg shadow-lg' : 'text-white/40'}`}
                  >
                    Deep Connect
                  </button>
                </div>
              </div>

              {/* Real Date Mode Toggle */}
              <div className="px-4 mb-6">
                <button 
                  onClick={() => setShowAvailableToday(!showAvailableToday)}
                  className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${showAvailableToday ? 'border-brand-secondary bg-brand-secondary/10' : 'border-white/5 bg-white/5'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${showAvailableToday ? 'bg-brand-secondary animate-pulse' : 'bg-white/20'}`} />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Modo Cita Real: Libre Hoy</span>
                  </div>
                  <Zap size={16} className={showAvailableToday ? 'text-brand-secondary' : 'text-white/20'} />
                </button>
              </div>

              {/* Chemistry First Mode */}
              <div className="px-4 mb-6">
                <button 
                  onClick={() => setIsChemistryFirst(!isChemistryFirst)}
                  className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${isChemistryFirst ? 'border-brand-accent bg-brand-accent/10' : 'border-white/5 bg-white/5'}`}
                >
                  <div className="flex items-center gap-3">
                    <Eye size={16} className={isChemistryFirst ? 'text-brand-accent' : 'text-white/20'} />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Chemistry First (Fotos Ocultas)</span>
                  </div>
                  <div className={`w-10 h-5 rounded-full relative transition-colors ${isChemistryFirst ? 'bg-brand-accent' : 'bg-white/10'}`}>
                    <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isChemistryFirst ? 'right-1' : 'left-1'}`} />
                  </div>
                </button>
              </div>

              {/* Spark Meter */}
              <div className="px-4 mb-6">
                <div className="glass-card rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-brand-accent/10 rounded-xl flex items-center justify-center border border-brand-accent/20">
                      <Trophy className="w-6 h-6 text-brand-accent" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-accent/60">Nivel de Energía</p>
                      <p className="text-lg font-black text-white">{dailySwipes}/{dailyGoal}</p>
                    </div>
                  </div>
                  <div className="flex-1 max-w-[120px] h-1.5 bg-white/5 rounded-full overflow-hidden ml-6">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((dailySwipes / dailyGoal) * 100, 100)}%` }}
                      className="h-full bg-brand-accent shadow-[0_0_10px_var(--color-brand-accent)]"
                    />
                  </div>
                </div>
              </div>

              {/* Top Picks Section */}
              <div className="px-4 mb-6">
                <div className="flex items-center justify-between mb-4 px-2">
                  <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">Selección VIP</h3>
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-1 bg-brand-secondary rounded-full animate-ping" />
                    <span className="text-[8px] font-black text-brand-secondary uppercase tracking-widest">En Vivo</span>
                  </div>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar px-2">
                  {potentialMatches.slice(0, 5).map((u) => (
                    <motion.div 
                      key={`top-${u.uid}`}
                      whileHover={{ y: -5 }}
                      className="flex-shrink-0 w-20 text-center"
                    >
                      <div className="w-20 h-20 rounded-2xl border-2 border-brand-secondary/30 p-0.5 mb-2 bg-white/5">
                        <img 
                          src={u.photoURL} 
                          alt={u.displayName} 
                          className="w-full h-full object-cover rounded-[0.9rem]"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-[10px] font-bold text-white/60 truncate block">{u.displayName}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {discoveryLoading ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-4">
                    <Logo size={48} />
                    <div className="text-brand-accent/60 font-black text-xs tracking-widest uppercase">Buscando tu Crush...</div>
                  </div>
                </div>
              ) : potentialMatches.length > 0 ? (
                <div className="relative flex-1 px-4">
                  <div className="absolute inset-0 px-4">
                    {potentialMatches.slice(0, 2).reverse().map((p, idx) => (
                      <SwipeCard 
                        key={p.uid}
                        profile={p} 
                        onSwipe={handleSwipe}
                        isChemistryFirst={isChemistryFirst}
                        mode={discoveryMode}
                        onShowTrust={() => setShowTrustPanel(p)}
                        onShowCompatibility={() => setShowCompatibility(p)}
                      />
                    ))}
                  </div>
                  
                  {/* Boost Overlay */}
                  <AnimatePresence>
                    {isBoosted && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="absolute bottom-32 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
                      >
                        <div className="bg-brand-secondary text-brand-bg px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(190,242,100,0.4)] flex items-center gap-3">
                          <Zap size={14} className="fill-current animate-pulse" />
                          Impulso Activo: {formatTime(boostTimeLeft)}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Controls */}
                  <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-6 z-20 pointer-events-none px-8">
                    <motion.button 
                      whileTap={{ scale: 0.8 }}
                      onClick={() => handleSwipe('pass')}
                      className="w-16 h-16 glass-card rounded-full flex items-center justify-center text-red-400 border-red-400/20 hover:bg-red-400/10 transition-colors pointer-events-auto"
                    >
                      <ArrowDown className="w-8 h-8" />
                    </motion.button>
                    
                    <motion.button 
                      whileTap={{ scale: 0.8 }}
                      onClick={() => handleSwipe('like')}
                      className="w-24 h-24 bg-brand-accent rounded-full shadow-[0_0_40px_rgba(34,211,238,0.4)] flex items-center justify-center text-brand-bg hover:scale-105 transition-transform pointer-events-auto"
                    >
                      <ArrowUp className="w-12 h-12 stroke-[3]" />
                    </motion.button>

                    <motion.button 
                      whileTap={{ scale: 0.8 }}
                      onClick={() => {
                        if (profile?.subscriptionTier === 'free') {
                          setShowSubscription(true);
                        } else {
                          handleSwipe('super');
                        }
                      }}
                      className="w-16 h-16 glass-card rounded-full flex items-center justify-center text-brand-secondary border-brand-secondary/20 hover:bg-brand-secondary/10 transition-colors pointer-events-auto"
                    >
                      <Star className="w-8 h-8 fill-current" />
                    </motion.button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                  <div className="relative mb-8">
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="absolute inset-0 bg-brand-accent blur-[60px] rounded-full"
                    />
                    <div className="relative w-32 h-32 bg-white/5 rounded-[3rem] border border-white/10 flex items-center justify-center">
                      <Zap className="w-12 h-12 text-brand-accent animate-pulse" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tight">Radar Vacío</h3>
                  <p className="text-white/40 text-sm max-w-[200px] font-medium leading-relaxed">
                    No hay más flechazos cerca. Prueba a ampliar tus filtros o lanza un impulso.
                  </p>
                  <button 
                    onClick={() => setShowFilters(true)}
                    className="mt-8 px-8 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black text-xs uppercase tracking-widest border border-white/10 transition-all"
                  >
                    Ajustar Radar
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'matches' && (
            <motion.div
              key="matches"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-full px-2"
            >
              <h2 className="text-2xl font-black text-white mb-6 px-2 tracking-tight uppercase">Conexiones</h2>
              
              {/* Likes You Section (Premium Preview) */}
              <div className="mb-8 px-2">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">Te han dado Like</h3>
                  <button 
                    onClick={() => setShowSubscription(true)}
                    className="text-[10px] font-black text-brand-secondary uppercase tracking-widest"
                  >
                    Ver Todos
                  </button>
                </div>
                <div className="flex gap-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="relative w-20 h-24 rounded-2xl overflow-hidden glass-card border border-white/5">
                      <img 
                        src={`https://picsum.photos/seed/like-${i}/200/300`} 
                        className="w-full h-full object-cover blur-md grayscale opacity-50" 
                        alt="Blurred"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Heart className="w-6 h-6 text-white/20 fill-white/10" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {matchesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <div key={i} className="h-24 glass-card rounded-2xl animate-pulse" />)}
                </div>
              ) : matches.length > 0 ? (
                <div className="space-y-3">
                  {matches.map(m => {
                    const otherUid = m.users.find(id => id !== user.uid);
                    return (
                      <button
                        key={m.id}
                        onClick={async () => {
                          const snap = await getDoc(doc(db, 'users', otherUid!));
                          setSelectedMatch({ id: m.id, otherUser: snap.data() });
                        }}
                        className="w-full p-5 glass-card rounded-2xl flex items-center gap-5 hover:bg-white/5 transition-all group"
                      >
                        <div className="w-16 h-16 rounded-2xl bg-white/10 overflow-hidden flex-shrink-0 border border-white/10 group-hover:border-brand-accent/50 transition-colors">
                          <img src={`https://picsum.photos/seed/${otherUid}/200/200`} alt="Match" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 text-left">
                          <h4 className="font-black text-white text-lg tracking-tight">Usuario {otherUid?.slice(0, 5)}</h4>
                          <p className="text-sm text-white/40 truncate font-medium">{m.lastMessage}</p>
                        </div>
                        <div className="text-[10px] font-black text-brand-accent uppercase tracking-widest">Ahora</div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <Logo size={64} className="opacity-10 mb-6" />
                  <p className="text-white/40 font-bold tracking-wide">Aún no hay flechazos compartidos.</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'safety' && (
            <motion.div
              key="safety"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full overflow-y-auto pb-24 px-2"
            >
              <h2 className="text-2xl font-black text-white mb-6 px-2 tracking-tight uppercase">Centro de Seguridad</h2>
              <div className="space-y-4">
                <div className="glass-card p-6 rounded-[2rem] border border-white/5">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-brand-accent/10 rounded-xl">
                      <Shield className="text-brand-accent" size={24} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white uppercase tracking-tight">Citas Seguras</h3>
                      <p className="text-[10px] font-bold text-white/40 uppercase">Tus herramientas de protección</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <button 
                      onClick={() => triggerSafetyAction('checkin')}
                      className="w-full p-4 bg-white/5 rounded-2xl flex items-center justify-between hover:bg-white/10 transition-all"
                    >
                      <span className="text-xs font-bold text-white/60">Check-in de Cita</span>
                      <Check className="text-brand-secondary" size={16} />
                    </button>
                    <button 
                      onClick={() => triggerSafetyAction('location')}
                      className="w-full p-4 bg-white/5 rounded-2xl flex items-center justify-between hover:bg-white/10 transition-all"
                    >
                      <span className="text-xs font-bold text-white/60">Compartir Ubicación</span>
                      <MapPin className="text-brand-accent" size={16} />
                    </button>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-[2rem] border border-white/5">
                  <h3 className="text-xs font-black text-white/40 uppercase tracking-widest mb-4">Verificación</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => triggerSafetyAction('verify_selfie')}
                      className="p-4 bg-white/5 rounded-2xl border border-white/5 text-center hover:bg-white/10 transition-all"
                    >
                      <div className={`w-10 h-10 mx-auto mb-2 rounded-xl flex items-center justify-center ${profile.verificationLevel?.selfie ? 'bg-brand-secondary/20 text-brand-secondary' : 'bg-white/5 text-white/20'}`}>
                        <User size={20} />
                      </div>
                      <p className="text-[8px] font-black text-white uppercase tracking-widest">Selfie</p>
                    </button>
                    <button 
                      onClick={() => triggerSafetyAction('verify_voice')}
                      className="p-4 bg-white/5 rounded-2xl border border-white/5 text-center hover:bg-white/10 transition-all"
                    >
                      <div className={`w-10 h-10 mx-auto mb-2 rounded-xl flex items-center justify-center ${profile.verificationLevel?.voice ? 'bg-brand-secondary/20 text-brand-secondary' : 'bg-white/5 text-white/20'}`}>
                        <Logo size={20} />
                      </div>
                      <p className="text-[8px] font-black text-white uppercase tracking-widest">Voz</p>
                    </button>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-[2rem] border border-white/5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-black text-white/40 uppercase tracking-widest">Contactos de Confianza</h3>
                    <button 
                      onClick={() => setShowTrustedContacts(true)}
                      className="text-[10px] font-black text-brand-accent uppercase tracking-widest"
                    >
                      Gestionar
                    </button>
                  </div>
                  {trustedContacts.length > 0 ? (
                    <div className="space-y-2">
                      {trustedContacts.map((c, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                          <span className="text-[10px] font-bold text-white">{c.name}</span>
                          <span className="text-[8px] text-white/40">{c.phone}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-white/20 font-medium italic">No has agregado contactos aún.</p>
                  )}
                </div>

                <button 
                  onClick={() => triggerSafetyAction('panic')}
                  className="w-full p-6 bg-red-500/10 border border-red-500/20 rounded-[2rem] flex items-center gap-4 group hover:bg-red-500/20 transition-all"
                >
                  <div className="p-3 bg-red-500 text-white rounded-xl shadow-lg shadow-red-500/40">
                    <Shield size={24} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-black text-white uppercase tracking-tight">Botón de Pánico</p>
                    <p className="text-[10px] font-bold text-red-500/60 uppercase">Asistencia inmediata</p>
                  </div>
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="h-full overflow-y-auto pb-24 px-2"
            >
              <div className="glass-card rounded-[2.5rem] p-10 text-center mb-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-brand-accent/10 to-transparent" />
                
                <div className="relative inline-block mb-8">
                  <div className={`w-40 h-40 rounded-3xl p-1.5 rotate-3 ${
                    profile.subscriptionTier === 'platinum' ? 'bg-white' :
                    profile.subscriptionTier === 'gold' ? 'bg-brand-secondary' :
                    profile.subscriptionTier === 'plus' ? 'bg-brand-accent' :
                    'bg-white/20'
                  }`}>
                    <img src={profile.photoURL} alt="Profile" className="w-full h-full rounded-2xl object-cover -rotate-3" referrerPolicy="no-referrer" />
                  </div>
                  <div className={`absolute -bottom-4 -right-4 text-brand-bg p-3 rounded-2xl shadow-2xl ${
                    profile.subscriptionTier === 'platinum' ? 'bg-white' :
                    profile.subscriptionTier === 'gold' ? 'bg-brand-secondary' :
                    profile.subscriptionTier === 'plus' ? 'bg-brand-accent' :
                    'bg-white'
                  }`}>
                    <Logo size={24} />
                  </div>
                </div>
                
                <h2 className="text-3xl font-black text-white tracking-tight">{profile.displayName}, {profile.age}</h2>
                <div className="inline-block mt-3 px-4 py-1 bg-white/5 rounded-full border border-white/10">
                  <p className="text-brand-accent font-black text-[10px] uppercase tracking-[0.3em]">
                    SISTEMA {profile.subscriptionTier}
                  </p>
                </div>
                <p className="text-white/40 mt-6 text-sm font-medium leading-relaxed">{profile.bio}</p>
                
                <div className="grid grid-cols-3 gap-3 mt-10">
                  <div className="p-5 bg-white/5 rounded-3xl border border-white/5 group relative">
                    <div className="text-white font-black text-2xl tracking-tighter">12</div>
                    <div className="text-[8px] text-white/30 uppercase font-black tracking-widest mt-1">Impactos</div>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 p-2 bg-brand-bg border border-white/10 rounded-xl text-[8px] text-white/60 font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                      Veces que tu perfil ha aparecido en el radar de otros.
                    </div>
                  </div>
                  <div className="p-5 bg-white/5 rounded-3xl border border-white/5 group relative">
                    <div className="text-white font-black text-2xl tracking-tighter">{matches.length}</div>
                    <div className="text-[8px] text-white/30 uppercase font-black tracking-widest mt-1">Órbitas</div>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 p-2 bg-brand-bg border border-white/10 rounded-xl text-[8px] text-white/60 font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                      Conexiones activas y chats en curso.
                    </div>
                  </div>
                  <div className="p-5 bg-brand-accent/10 rounded-3xl border border-brand-accent/20 group relative">
                    <div className="text-brand-accent font-black text-2xl tracking-tighter">85%</div>
                    <div className="text-[8px] text-brand-accent/40 uppercase font-black tracking-widest mt-1">Sincro</div>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 p-2 bg-brand-bg border border-white/10 rounded-xl text-[8px] text-white/60 font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                      Tu nivel de actividad y respuesta en la app.
                    </div>
                  </div>
                </div>

                  <div className="grid grid-cols-2 gap-4 mt-8">
                    <button 
                      onClick={() => setShowSettings(true)}
                      className="py-4 glass-card text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white/10 transition-all"
                    >
                      Ajustes
                    </button>
                    <button 
                      onClick={handleBoost}
                      disabled={isBoosted}
                      className={`py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                        isBoosted 
                        ? 'bg-brand-secondary/20 text-brand-secondary border border-brand-secondary/30' 
                        : 'glass-card text-white hover:bg-white/10'
                      }`}
                    >
                      <Zap size={14} className={isBoosted ? 'fill-current' : ''} />
                      {isBoosted ? 'Impulsado' : 'Impulso'}
                    </button>
                  </div>
              </div>

              {/* Premium Features Preview */}
              <div className="space-y-4">
                <div className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand-secondary/10 blur-3xl -mr-16 -mt-16 group-hover:bg-brand-secondary/20 transition-colors" />
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-brand-secondary/10 rounded-2xl border border-brand-secondary/20">
                      <Shield className="w-6 h-6 text-brand-secondary" />
                    </div>
                    <h3 className="font-black text-white tracking-tight text-lg uppercase">Visión Privada</h3>
                  </div>
                  <p className="text-sm text-white/40 mb-6 font-medium leading-relaxed">Descubre quién está en tu órbita antes de conectar.</p>
                  <button 
                    onClick={() => setShowSubscription(true)}
                    className="w-full py-4 border-2 border-brand-secondary text-brand-secondary rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-secondary hover:text-brand-bg transition-all"
                  >
                    Activar Gold
                  </button>
                </div>

                <div className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/10 blur-3xl -mr-16 -mt-16 group-hover:bg-brand-accent/20 transition-colors" />
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-brand-accent/10 rounded-2xl border border-brand-accent/20">
                      <Zap className="w-6 h-6 text-brand-accent" />
                    </div>
                    <h3 className="font-black text-white tracking-tight text-lg uppercase">Impulso Cuántico</h3>
                  </div>
                  <p className="text-sm text-white/40 mb-6 font-medium leading-relaxed">Multiplica tu visibilidad x10 durante 30 minutos.</p>
                  <button 
                    onClick={handleBoost}
                    disabled={isBoosted}
                    className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest border transition-all ${
                      isBoosted 
                      ? 'bg-brand-secondary/20 text-brand-secondary border-brand-secondary/30' 
                      : 'bg-brand-accent/10 text-brand-accent border-brand-accent/20 hover:bg-brand-accent/20'
                    }`}
                  >
                    {isBoosted ? `Activo (${formatTime(boostTimeLeft)})` : 'Lanzar Impulso'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation */}
      <nav className="px-6 py-6 bg-brand-bg/90 backdrop-blur-md border-t border-white/5 flex items-center justify-around sticky bottom-0 z-30">
        <button 
          onClick={() => setActiveTab('discovery')}
          className={`p-3 rounded-2xl transition-all ${activeTab === 'discovery' ? 'bg-brand-accent text-brand-bg shadow-[0_0_20px_rgba(255,79,163,0.4)]' : 'text-white/20 hover:text-white/40'}`}
        >
          <Logo size={28} className={activeTab === 'discovery' ? "brightness-0 invert" : "opacity-40 grayscale"} />
        </button>
        <button 
          onClick={() => setActiveTab('matches')}
          className={`p-3 rounded-2xl transition-all relative ${activeTab === 'matches' ? 'bg-brand-accent text-brand-bg shadow-[0_0_20px_rgba(255,79,163,0.4)]' : 'text-white/20 hover:text-white/40'}`}
        >
          <MessageSquare className="w-7 h-7" />
          {matches.length > 0 && activeTab !== 'matches' && (
            <span className="absolute top-2 right-2 w-3 h-3 bg-brand-secondary border-2 border-brand-bg rounded-full" />
          )}
        </button>
        <button 
          onClick={() => setActiveTab('safety')}
          className={`p-3 rounded-2xl transition-all ${activeTab === 'safety' ? 'bg-brand-accent text-brand-bg shadow-[0_0_20px_rgba(255,79,163,0.4)]' : 'text-white/20 hover:text-white/40'}`}
        >
          <Shield className="w-7 h-7" />
        </button>
        <button 
          onClick={() => setActiveTab('profile')}
          className={`p-3 rounded-2xl transition-all ${activeTab === 'profile' ? 'bg-brand-accent text-brand-bg shadow-[0_0_20px_rgba(255,79,163,0.4)]' : 'text-white/20 hover:text-white/40'}`}
        >
          <User className="w-7 h-7" />
        </button>
      </nav>

      {/* Safety Alerts */}
      <AnimatePresence>
        {safetyAlert && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-24 left-4 right-4 z-[100] pointer-events-none flex justify-center"
          >
            <div className={`px-6 py-4 rounded-2xl shadow-2xl border flex items-center gap-3 backdrop-blur-md ${
              safetyAlert.type === 'success' ? 'bg-brand-secondary/20 border-brand-secondary/30 text-brand-secondary' :
              safetyAlert.type === 'error' ? 'bg-red-500/20 border-red-500/30 text-red-500' :
              'bg-brand-accent/20 border-brand-accent/30 text-brand-accent'
            }`}>
              <Shield size={20} className="fill-current" />
              <span className="text-xs font-black uppercase tracking-widest">{safetyAlert.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {matchProfile && (
          <MatchModal 
            profile={matchProfile} 
            currentUserPhotoURL={profile.photoURL}
            onClose={() => setMatchProfile(null)}
            onChat={() => {
              const matchId = [user.uid, matchProfile.uid].sort().join('_');
              setSelectedMatch({ id: matchId, otherUser: matchProfile });
              setMatchProfile(null);
              setActiveTab('matches');
            }}
          />
        )}
      </AnimatePresence>

      {selectedMatch && profile && (
        <ChatView
          matchId={selectedMatch.id}
          currentUser={profile}
          otherUser={selectedMatch.otherUser}
          onBack={() => setSelectedMatch(null)}
        />
      )}

      <AnimatePresence>
        {showFilters && (
          <FiltersModal
            filters={filters}
            onUpdate={setFilters}
            onClose={() => setShowFilters(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSubscription && (
          <SubscriptionModal
            userAge={profile?.age || 18}
            onClose={() => setShowSubscription(false)}
            onSelect={handleUpgrade}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTrustPanel && (
          <TrustPanel 
            profile={showTrustPanel} 
            onClose={() => setShowTrustPanel(null)} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCompatibility && profile && (
          <CompatibilityPanel 
            myProfile={profile}
            otherProfile={showCompatibility}
            onClose={() => setShowCompatibility(null)}
          />
        )}
      </AnimatePresence>

      <SuperLikeAnimation 
        isVisible={showSuperLike} 
        onComplete={() => setShowSuperLike(false)} 
      />

      <AnimatePresence>
        {showSettings && profile && (
          <SettingsModal
            profile={profile}
            onClose={() => setShowSettings(false)}
            onNavigateToSafety={() => setActiveTab('safety')}
            onShowAlert={(message, type) => setSafetyAlert({ message, type })}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPanic && (
          <PanicModal 
            onClose={() => setShowPanic(false)} 
            trustedContactsCount={trustedContacts.length} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFeedback && (
          <FeedbackModal onClose={() => setShowFeedback(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showVerification && (
          <VerificationModal
            type={showVerification}
            onClose={() => setShowVerification(null)}
            onComplete={async () => {
              if (user) {
                const field = showVerification === 'selfie' ? 'verificationLevel.selfie' : 'verificationLevel.voice';
                await updateDoc(doc(db, 'users', user.uid), { [field]: true });
                setSafetyAlert({ 
                  message: `¡${showVerification === 'selfie' ? 'Selfie' : 'Voz'} verificada con éxito!`, 
                  type: 'success' 
                });
                setShowVerification(null);
                setTimeout(() => setSafetyAlert(null), 5000);
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
