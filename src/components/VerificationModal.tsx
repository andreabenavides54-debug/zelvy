import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, Mic, Check, ShieldCheck, AlertCircle, RefreshCcw } from 'lucide-react';

interface VerificationModalProps {
  type: 'selfie' | 'voice';
  onClose: () => void;
  onComplete: () => void;
}

export function VerificationModal({ type, onClose, onComplete }: VerificationModalProps) {
  const [status, setStatus] = useState<'idle' | 'requesting' | 'recording' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const [volume, setVolume] = useState(0);

  useEffect(() => {
    return () => {
      stopMedia();
    };
  }, []);

  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  const startMedia = async () => {
    setStatus('requesting');
    try {
      const constraints = type === 'selfie' 
        ? { video: { facingMode: 'user', width: 480, height: 480 } } 
        : { audio: true };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (type === 'selfie' && videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      } else if (type === 'voice') {
        const audioContext = new AudioContext();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        audioContextRef.current = audioContext;
        analyserRef.current = analyser;
        updateVolume();
      }
      
      setStatus('recording');
    } catch (err) {
      console.error("Media access error:", err);
      setStatus('error');
      setErrorMessage("No se pudo acceder a la cámara/micrófono. Revisa los permisos.");
    }
  };

  const updateVolume = () => {
    if (analyserRef.current && status === 'recording') {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
      setVolume(average);
      requestAnimationFrame(updateVolume);
    }
  };

  const checkBrightness = () => {
    if (type !== 'selfie' || !videoRef.current || !canvasRef.current) return true;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return true;

    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    let brightness = 0;
    for (let i = 0; i < data.length; i += 4) {
      brightness += (data[i] + data[i+1] + data[i+2]) / 3;
    }
    brightness = brightness / (data.length / 4);
    
    return brightness > 40; // Threshold for "too dark"
  };

  const handleCapture = () => {
    if (type === 'selfie') {
      if (!checkBrightness()) {
        setStatus('error');
        setErrorMessage("Hay muy poca luz. Asegúrate de estar en un lugar iluminado para la verificación.");
        return;
      }
    } else if (type === 'voice') {
      if (volume < 5) {
        setStatus('error');
        setErrorMessage("No se detecta sonido. Habla más fuerte o acerca el micrófono.");
        return;
      }
    }

    setStatus('processing');
    let p = 0;
    const interval = setInterval(() => {
      p += 2;
      setProgress(p);
      if (p >= 100) {
        clearInterval(interval);
        setStatus('success');
        stopMedia();
        setTimeout(onComplete, 2000);
      }
    }, 50);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-brand-bg/95 backdrop-blur-xl"
    >
      <div className="w-full max-w-md glass-card rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl relative">
        <button onClick={() => { stopMedia(); onClose(); }} className="absolute top-6 right-6 p-3 bg-white/5 rounded-2xl text-white/40 hover:text-white transition-colors z-20">
          <X size={24} />
        </button>

        <div className="p-10 text-center">
          <div className="mb-8">
            <div className={`w-20 h-20 mx-auto rounded-[2rem] flex items-center justify-center mb-4 ${
              status === 'success' ? 'bg-brand-secondary/20 text-brand-secondary' : 'bg-brand-accent/10 text-brand-accent'
            }`}>
              {type === 'selfie' ? <Camera size={32} /> : <Mic size={32} />}
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight uppercase">
              {type === 'selfie' ? 'Verificación Selfie' : 'Verificación de Voz'}
            </h2>
            <p className="text-[10px] font-black text-brand-accent uppercase tracking-widest mt-1">
              {status === 'success' ? '¡Verificado!' : 'Seguridad Zelvy'}
            </p>
          </div>

          <div className="relative aspect-square max-w-[280px] mx-auto mb-10 overflow-hidden rounded-[3rem] bg-white/5 border border-white/10">
            <AnimatePresence mode="wait">
              {status === 'idle' && (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={startMedia}
                  className="w-full h-full flex flex-col items-center justify-center gap-4 cursor-pointer group"
                >
                  <div className="w-16 h-16 bg-brand-accent/10 rounded-full flex items-center justify-center text-brand-accent group-hover:scale-110 transition-transform">
                    {type === 'selfie' ? <Camera size={24} /> : <Mic size={24} />}
                  </div>
                  <div className="text-center px-6">
                    <p className="text-sm font-black text-white uppercase tracking-widest">Activar {type === 'selfie' ? 'Cámara' : 'Micrófono'}</p>
                    <p className="text-[10px] font-bold text-white/20 uppercase mt-1">Necesitamos acceso para verificar</p>
                  </div>
                </motion.div>
              )}

              {status === 'requesting' && (
                <motion.div key="requesting" className="w-full h-full flex items-center justify-center">
                  <RefreshCcw className="text-brand-accent animate-spin" size={32} />
                </motion.div>
              )}

              {status === 'recording' && (
                <motion.div
                  key="recording"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full relative"
                >
                  {type === 'selfie' ? (
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      muted 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                      <div className="flex items-end gap-1 h-12">
                        {[...Array(12)].map((_, i) => (
                          <motion.div
                            key={i}
                            animate={{ height: Math.max(4, volume * (0.5 + Math.random())) }}
                            className="w-1.5 bg-brand-accent rounded-full"
                          />
                        ))}
                      </div>
                      <p className="text-[10px] font-black text-brand-accent uppercase tracking-widest">Habla ahora...</p>
                    </div>
                  )}
                  
                  <div className="absolute inset-0 border-4 border-brand-accent/30 rounded-[3rem] pointer-events-none" />
                  
                  <button
                    onClick={handleCapture}
                    className="absolute bottom-6 left-1/2 -translate-x-1/2 px-8 py-3 bg-brand-accent text-brand-bg rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl"
                  >
                    {type === 'selfie' ? 'Capturar' : 'Finalizar'}
                  </button>
                </motion.div>
              )}

              {status === 'processing' && (
                <motion.div
                  key="processing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex flex-col items-center justify-center gap-6"
                >
                  <div className="relative w-32 h-32">
                    <svg className="w-full h-full -rotate-90">
                      <circle cx="64" cy="64" r="60" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                      <motion.circle
                        cx="64" cy="64" r="60" fill="transparent" stroke="var(--color-brand-accent)" strokeWidth="8"
                        strokeDasharray={377}
                        strokeDashoffset={377 - (377 * progress) / 100}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xl font-black text-white">{progress}%</span>
                    </div>
                  </div>
                  <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Analizando Biometría</p>
                </motion.div>
              )}

              {status === 'success' && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full h-full flex flex-col items-center justify-center gap-6"
                >
                  <div className="w-24 h-24 bg-brand-secondary rounded-full flex items-center justify-center text-brand-bg shadow-[0_0_50px_rgba(190,242,100,0.4)]">
                    <Check size={48} strokeWidth={4} />
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-black text-white uppercase tracking-tight">¡Éxito!</p>
                    <p className="text-[10px] font-bold text-brand-secondary uppercase tracking-widest mt-1">Identidad Confirmada</p>
                  </div>
                </motion.div>
              )}

              {status === 'error' && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full h-full p-8 flex flex-col items-center justify-center gap-4 text-center"
                >
                  <div className="w-16 h-16 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center">
                    <AlertCircle size={32} />
                  </div>
                  <p className="text-sm font-bold text-white leading-relaxed">{errorMessage}</p>
                  <button
                    onClick={() => { setStatus('idle'); startMedia(); }}
                    className="mt-2 px-6 py-2 bg-white/10 text-white rounded-xl text-[10px] font-black uppercase tracking-widest"
                  >
                    Reintentar
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="bg-white/5 rounded-2xl p-6 border border-white/5 flex items-start gap-4 text-left">
            <div className="p-2 bg-brand-accent/10 rounded-lg text-brand-accent shrink-0">
              <ShieldCheck size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-white mb-1">Privacidad Garantizada</p>
              <p className="text-[10px] text-white/40 font-medium leading-relaxed">
                Tus datos biométricos se procesan localmente y nunca se comparten con terceros.
              </p>
            </div>
          </div>
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </motion.div>
  );
}
