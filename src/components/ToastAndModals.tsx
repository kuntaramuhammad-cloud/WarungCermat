import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, X } from 'lucide-react';
import { ConfirmDialogState, ToastMessage } from '../types';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 left-1/2 -translate-x-1/2 z-[70] w-[92%] max-w-sm pointer-events-none flex flex-col gap-2 items-center"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const toneClasses =
          t.tone === 'rose'
            ? 'bg-rose-50 text-rose-600 border-rose-200'
            : t.tone === 'amber'
              ? 'bg-amber-50 text-amber-600 border-amber-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200';
        const Icon = t.tone === 'rose' || t.tone === 'amber' ? AlertTriangle : CheckCircle2;

        return (
          <div
            key={t.id}
            className="pointer-events-auto w-full bg-white/95 backdrop-blur-xl border border-white shadow-[0_12px_32px_-8px_rgba(20,83,45,0.22)] rounded-2xl p-3 flex items-center gap-3 transition-all duration-200"
          >
            <div
              className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${toneClasses}`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[#122019] truncate">{t.title}</p>
              <p className="text-[11px] text-[#5a6e63] truncate">{t.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Tutup notifikasi"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

interface ConfirmDialogProps {
  dialog: ConfirmDialogState | null;
  onClose: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ dialog, onClose }) => {
  useEffect(() => {
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog, onClose]);

  if (!dialog) return null;

  const isRose = dialog.tone === 'rose';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#122019]/45 backdrop-blur-xs p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xs bg-white/95 backdrop-blur-xl rounded-3xl p-5 shadow-2xl border border-white">
        <div
          className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-3 ${
            isRose ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'
          }`}
        >
          {isRose ? <AlertTriangle className="w-6 h-6" /> : <HelpCircle className="w-6 h-6" />}
        </div>
        <h3 className="text-base font-extrabold text-[#122019] mb-1">{dialog.title}</h3>
        <p className="text-xs text-[#5a6e63] leading-relaxed mb-5">{dialog.message}</p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[42px] py-2.5 px-4 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              const fn = dialog.onConfirm;
              onClose();
              fn();
            }}
            className={`flex-1 min-h-[42px] py-2.5 px-4 rounded-full text-white text-xs font-bold shadow-md transition-colors whitespace-nowrap shrink-0 ${
              isRose ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {dialog.confirmText || 'Ya, Lanjutkan'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ModalSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const ModalSheet: React.FC<ModalSheetProps> = ({ open, onClose, title, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#122019]/40 backdrop-blur-xs p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border border-white max-h-[88vh] overflow-y-auto">
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-3 sm:hidden" />
        {title && (
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="text-base font-extrabold text-[#14532D]">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup dialog"
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};
