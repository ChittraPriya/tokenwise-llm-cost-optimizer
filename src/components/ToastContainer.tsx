import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTokenWise } from '../context/TokenWiseContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useTokenWise();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto rounded-2xl tw-glass-elevated p-4 flex items-start gap-3"
          >
            <span className="mt-0.5 shrink-0">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#27D9A0]" />
              ) : toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-[#FF657A]" />
              ) : (
                <Info className="w-4 h-4 text-[#21C8E8]" />
              )}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#F4F7FF]">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs text-[#A7B4CC] leading-relaxed">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#71809D] hover:text-[#F4F7FF] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
