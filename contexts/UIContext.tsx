import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Toast, ToastProps } from '../components/GlassUI';
import { AnimatePresence } from 'framer-motion';

interface ToastInfo extends Omit<ToastProps, 'onClose'> {
  id: string;
}

interface UIContextType {
  showToast: (message: string, type?: ToastInfo['type']) => void;
}

const UIContext = createContext<UIContextType>({} as UIContextType);

export const UIProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  const showToast = useCallback((message: string, type: ToastInfo['type'] = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <UIContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container">
        <AnimatePresence>
          {toasts.map((toast) => (
            <Toast 
              key={toast.id} 
              message={toast.message} 
              type={toast.type} 
              onClose={() => removeToast(toast.id)} 
            />
          ))}
        </AnimatePresence>
      </div>
    </UIContext.Provider>
  );
};

export const useUI = () => useContext(UIContext);
