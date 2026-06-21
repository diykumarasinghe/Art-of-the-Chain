'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const success = (message: string) => showToast(message, 'success');
  const error = (message: string) => showToast(message, 'error');
  const info = (message: string) => showToast(message, 'info');

  return (
    <ToastContext.Provider value={{ showToast, success, error, info }}>
      {children}
      
      {/* Toast container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="pointer-events-auto w-full"
            >
              <div
                className={`p-4 rounded-2xl border shadow-lg flex items-start gap-3 bg-white font-sans text-xs font-bold`}
                style={{
                  borderColor:
                    toast.type === 'success'
                      ? '#DEF7EC'
                      : toast.type === 'error'
                      ? '#FDE8E8'
                      : '#EFE3FF',
                  color:
                    toast.type === 'success'
                      ? '#03543F'
                      : toast.type === 'error'
                      ? '#9B1C1C'
                      : '#3F2A56',
                }}
              >
                {toast.type === 'success' && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                )}
                {toast.type === 'error' && (
                  <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />
                )}
                {toast.type === 'info' && (
                  <Info className="h-5 w-5 text-purple-primary flex-shrink-0" />
                )}
                
                <div className="flex-1 leading-relaxed">
                  {toast.message}
                </div>
                
                <button
                  type="button"
                  onClick={() => {
                    setToasts((prev) => prev.filter((t) => t.id !== toast.id));
                  }}
                  className="h-5 w-5 rounded-full hover:bg-lavender/30 flex items-center justify-center text-purple-text/40 hover:text-purple-text cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
