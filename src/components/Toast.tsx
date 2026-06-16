/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastContextType {
  toast: (message: string, type?: ToastType, title?: string, duration?: number) => void;
  success: (message: string, title?: string, duration?: number) => void;
  error: (message: string, title?: string, duration?: number) => void;
  warning: (message: string, title?: string, duration?: number) => void;
  info: (message: string, title?: string, duration?: number) => void;
  remove: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

interface ToastProviderProps {
  children: React.ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const toast = useCallback((message: string, type: ToastType = 'info', title?: string, duration = 4000) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastMessage = { id, type, title, message, duration };
    setToasts((prev) => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        remove(id);
      }, duration);
    }
  }, [remove]);

  const success = useCallback((message: string, title?: string, duration?: number) => {
    toast(message, 'success', title || 'Thành công', duration);
  }, [toast]);

  const error = useCallback((message: string, title?: string, duration?: number) => {
    toast(message, 'error', title || 'Lỗi', duration);
  }, [toast]);

  const warning = useCallback((message: string, title?: string, duration?: number) => {
    toast(message, 'warning', title || 'Cảnh báo', duration);
  }, [toast]);

  const info = useCallback((message: string, title?: string, duration?: number) => {
    toast(message, 'info', title || 'Thông báo', duration);
  }, [toast]);

  const values = useMemo(() => ({
    toast,
    success,
    error,
    warning,
    info,
    remove,
  }), [toast, success, error, warning, info, remove]);

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-emerald-50 border-emerald-200/80',
          text: 'text-emerald-900',
          icon: <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />,
          progress: 'bg-emerald-500',
        };
      case 'error':
        return {
          bg: 'bg-rose-50 border-rose-200/80',
          text: 'text-rose-900',
          icon: <XCircle className="w-5 h-5 text-rose-600 shrink-0" />,
          progress: 'bg-rose-500',
        };
      case 'warning':
        return {
          bg: 'bg-amber-50 border-amber-200/80',
          text: 'text-amber-900',
          icon: <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />,
          progress: 'bg-amber-500',
        };
      case 'info':
      default:
        return {
          bg: 'bg-blue-50 border-blue-200/80',
          text: 'text-blue-900',
          icon: <Info className="w-5 h-5 text-blue-600 shrink-0" />,
          progress: 'bg-blue-500',
        };
    }
  };

  return (
    <ToastContext.Provider value={values}>
      {children}
      
      {/* Toast Portalled Stack Container */}
      <div 
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none md:max-w-md" 
        id="toast-notification-center"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((t) => {
            const styles = getToastStyles(t.type);
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                className={`pointer-events-auto flex gap-3.5 p-4 rounded-xl border shadow-lg overflow-hidden relative ${styles.bg} ${styles.text}`}
                id={`toast-item-${t.id}`}
              >
                {styles.icon}
                
                <div className="flex-1 space-y-0.5">
                  {t.title && (
                    <h5 className="font-bold text-xs uppercase tracking-wider opacity-90">{t.title}</h5>
                  )}
                  <p className="text-xs font-medium leading-relaxed">{t.message}</p>
                </div>

                <button
                  type="button"
                  onClick={() => remove(t.id)}
                  className="text-slate-400 hover:text-slate-600 p-0.5 transition-colors self-start shrink-0 rounded-md hover:bg-black/5"
                  aria-label="Close notification"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Animated progress bar indicator of toast expiration */}
                {t.duration && t.duration > 0 && (
                  <motion.div
                    className={`absolute bottom-0 left-0 right-0 h-1 origin-left ${styles.progress}`}
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: t.duration / 1000, ease: 'linear' }}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
