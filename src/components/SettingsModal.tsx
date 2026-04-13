import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, Bell, Lock, Eye, Trash2, LogOut, ChevronRight, Smartphone, Globe, FileText, Scale } from 'lucide-react';
import { auth, db } from '../firebase';
import { signOut } from 'firebase/auth';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { UserProfile } from '../types';
import { LegalModal } from './LegalModal';
import { SupportModal } from './SupportModal';

interface SettingsModalProps {
  profile: UserProfile;
  onClose: () => void;
  onNavigateToSafety?: () => void;
  onShowAlert?: (message: string, type: 'success' | 'error' | 'info') => void;
}

export function SettingsModal({ profile, onClose, onNavigateToSafety, onShowAlert }: SettingsModalProps) {
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [legalType, setLegalType] = useState<'terms' | 'privacy' | 'cookies' | null>(null);
  const [showSupport, setShowSupport] = useState(false);
  const [notifications, setNotifications] = useState({
    matches: true,
    messages: true,
    likes: true
  });

  const handleUpdatePrivacy = async (field: string, value: any) => {
    if (!auth.currentUser) return;
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        [field]: value
      });
    } catch (error) {
      console.error("Update failed", error);
    }
  };

  const handleDeleteAccount = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      // First try to delete the auth user (this is the one that usually requires recent login)
      await auth.currentUser.delete();
      
      // If successful, delete the firestore document
      await deleteDoc(doc(db, 'users', auth.currentUser.uid));
      
      onShowAlert?.("Cuenta eliminada correctamente.", 'success');
      setTimeout(() => window.location.reload(), 2000);
    } catch (error: any) {
      console.error("Delete failed", error);
      if (error.code === 'auth/requires-recent-login') {
        onShowAlert?.("⚠️ Acción Protegida: Por seguridad, debes cerrar sesión e iniciarla de nuevo para confirmar que quieres eliminar tu cuenta.", 'error');
      } else if (error.code === 'auth/user-token-expired') {
        onShowAlert?.("Tu sesión ha expirado. Por favor, inicia sesión de nuevo.", 'error');
      } else {
        onShowAlert?.("No se pudo eliminar la cuenta. Verifica tu conexión e inténtalo de nuevo.", 'error');
      }
      setShowDeleteConfirm(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-brand-bg/90 backdrop-blur-xl"
    >
      <div className="w-full max-w-md h-[80vh] glass-card rounded-[3rem] flex flex-col overflow-hidden border border-white/10 shadow-2xl">
        {/* Header */}
        <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight uppercase">Ajustes</h2>
            <p className="text-[10px] font-black text-brand-accent uppercase tracking-widest mt-1">Configuración de Órbita</p>
          </div>
          <button onClick={onClose} className="p-3 bg-white/5 rounded-2xl text-white/40 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
          {/* Account Section */}
          <section className="space-y-4">
            <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Cuenta y Seguridad</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-brand-accent/10 rounded-xl text-brand-accent">
                    <Shield size={20} />
                  </div>
                  <span className="text-sm font-bold text-white/80">Verificación de Email</span>
                </div>
                <span className="text-[10px] font-black text-brand-secondary uppercase tracking-widest">Activo</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white/5 rounded-xl text-white/40">
                    <Smartphone size={20} />
                  </div>
                  <span className="text-sm font-bold text-white/80">Número de Teléfono</span>
                </div>
                <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                  {profile.phoneNumber || 'No vinculado'}
                </span>
              </div>
            </div>
          </section>

          {/* Privacy Section */}
          <section className="space-y-4">
            <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Privacidad</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white/5 rounded-xl text-white/40">
                    <Eye size={20} />
                  </div>
                  <span className="text-sm font-bold text-white/80">Mostrarme en Zelvy</span>
                </div>
                <button 
                  onClick={() => handleUpdatePrivacy('isVisible', !profile.isVisible)}
                  className={`w-12 h-6 rounded-full relative transition-colors ${profile.isVisible ? 'bg-brand-accent' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-brand-bg rounded-full transition-all ${profile.isVisible ? 'right-1' : 'left-1'}`} />
                </button>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white/5 rounded-xl text-white/40">
                    <Lock size={20} />
                  </div>
                  <span className="text-sm font-bold text-white/80">Modo Incógnito</span>
                </div>
                <button 
                  onClick={() => handleUpdatePrivacy('isIncognito', !profile.isIncognito)}
                  className={`w-12 h-6 rounded-full relative transition-colors ${profile.isIncognito ? 'bg-brand-secondary' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-brand-bg rounded-full transition-all ${profile.isIncognito ? 'right-1' : 'left-1'}`} />
                </button>
              </div>
            </div>
          </section>

          {/* Notifications */}
          <section className="space-y-4">
            <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Notificaciones</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white/5 rounded-xl text-white/40">
                    <Bell size={20} />
                  </div>
                  <span className="text-sm font-bold text-white/80">Nuevos Flechazos</span>
                </div>
                <button 
                  onClick={() => setNotifications({ ...notifications, matches: !notifications.matches })}
                  className={`w-12 h-6 rounded-full relative transition-colors ${notifications.matches ? 'bg-brand-accent' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-brand-bg rounded-full transition-all ${notifications.matches ? 'right-1' : 'left-1'}`} />
                </button>
              </div>
            </div>
          </section>

          {/* Safety Section */}
          <section className="space-y-4">
            <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Seguridad y Ayuda</h3>
            <div className="space-y-2">
              <button 
                onClick={() => {
                  onClose();
                  onNavigateToSafety?.();
                }}
                className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-brand-secondary/10 rounded-xl text-brand-secondary">
                    <Shield size={20} />
                  </div>
                  <span className="text-sm font-bold text-white/80">Centro de Seguridad</span>
                </div>
                <ChevronRight size={16} className="text-white/20" />
              </button>
              <button 
                onClick={() => setShowSupport(true)}
                className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white/5 rounded-xl text-white/40">
                    <Globe size={20} />
                  </div>
                  <span className="text-sm font-bold text-white/80">Ayuda y Soporte</span>
                </div>
                <ChevronRight size={16} className="text-white/20" />
              </button>
            </div>
          </section>

          {/* Legal Section */}
          <section className="space-y-4">
            <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Legal</h3>
            <div className="space-y-2">
              <button 
                onClick={() => setLegalType('terms')}
                className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white/5 rounded-xl text-white/40">
                    <Scale size={20} />
                  </div>
                  <span className="text-sm font-bold text-white/80">Términos y Condiciones</span>
                </div>
                <ChevronRight size={16} className="text-white/20" />
              </button>
              <button 
                onClick={() => setLegalType('privacy')}
                className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white/5 rounded-xl text-white/40">
                    <FileText size={20} />
                  </div>
                  <span className="text-sm font-bold text-white/80">Política de Privacidad</span>
                </div>
                <ChevronRight size={16} className="text-white/20" />
              </button>
            </div>
          </section>

          {/* Actions */}
          <section className="pt-8 space-y-4">
            <button 
              onClick={() => signOut(auth)}
              className="w-full py-5 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3"
            >
              <LogOut size={18} />
              Cerrar Sesión
            </button>
            
            {!showDeleteConfirm ? (
              <button 
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full py-5 border-2 border-red-500/20 text-red-500 hover:bg-red-500/10 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3"
              >
                <Trash2 size={18} />
                Eliminar Cuenta
              </button>
            ) : (
              <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-3xl space-y-4">
                <p className="text-[10px] font-black text-red-500 uppercase tracking-widest text-center">
                  ¿ESTÁS SEGURO? ESTA ACCIÓN ES IRREVERSIBLE
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setShowDeleteConfirm(false)}
                    className="py-3 bg-white/5 text-white rounded-xl font-black text-[10px] uppercase tracking-widest"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleDeleteAccount}
                    disabled={loading}
                    className="py-3 bg-red-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest"
                  >
                    {loading ? 'Eliminando...' : 'Sí, Eliminar'}
                  </button>
                </div>
              </div>
            )}
          </section>

          <div className="text-center pt-8">
            <p className="text-[10px] font-black text-white/10 uppercase tracking-[0.5em]">Zelvy v1.1.0</p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {legalType && (
          <LegalModal type={legalType} onClose={() => setLegalType(null)} />
        )}
        {showSupport && (
          <SupportModal onClose={() => setShowSupport(false)} onShowAlert={onShowAlert} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
