import React from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';
import { Toast as ToastType } from '../hooks/useToast';

interface ToastContainerProps {
  toasts: ToastType[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg
            animate-in slide-in-from-bottom-2 duration-200
            ${toast.type === 'success'
              ? 'bg-surface border-success/30 text-success'
              : 'bg-surface border-error/30 text-error'
            }`}
          style={{ minWidth: 260 }}
        >
          {toast.type === 'success'
            ? <CheckCircle size={18} />
            : <XCircle size={18} />
          }
          <span className="text-sm text-text-primary flex-1">{toast.message}</span>
          <button
            onClick={() => onRemove(toast.id)}
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
