import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const iconMap = {
    success: 'bi-check-circle-fill text-success',
    error: 'bi-exclamation-triangle-fill text-danger',
    warning: 'bi-info-circle-fill text-warning',
    info: 'bi-bell-fill text-info'
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="im-toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="im-toast d-flex align-items-start gap-2">
            <i className={`bi ${iconMap[t.type] || iconMap.info} fs-5 lh-1 mt-1`} />
            <div className="flex-grow-1 small">{t.message}</div>
            <button
              type="button"
              className="btn-close btn-close-white btn-sm"
              aria-label="Close"
              onClick={() => dismiss(t.id)}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
