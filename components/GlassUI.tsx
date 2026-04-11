import React, { forwardRef } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

// --- Glass Card ---
export interface CardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  variant?: 'glass' | 'neumorph' | 'flat';
  noPadding?: boolean;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

export const Card: React.FC<CardProps> = ({ children, className = '', variant = 'glass', noPadding = false, ...props }) => {
  const baseClasses = "rounded-3xl transition-all duration-300 relative overflow-hidden";
  const paddingClass = noPadding ? "" : "p-6";
  
  const variants = {
    // Soft Glass: High blur, semi-transparent white, subtle border
    glass: "bg-white/60 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:bg-white/70",
    // Neumorph: Opaque but with soft extruded shadows
    neumorph: "bg-[#eef2f6] shadow-[-10px_-10px_30px_#ffffff,10px_10px_30px_#d1d9e6] border border-white/40",
    // Flat: Fallback
    flat: "bg-white shadow-sm border border-slate-100"
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`${baseClasses} ${paddingClass} ${variants[variant]} ${className}`}
      {...props}
    >
      {/* Glossy reflection effect for glass cards */}
      {variant === 'glass' && (
        <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
      )}
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
};

// --- Neumorphic Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger' | 'success' | 'glass' | 'ghost' | 'neumorph';
  icon?: React.ReactNode;
  children?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', size = 'md', className = '', icon, ...props }) => {
  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs rounded-xl",
    md: "px-6 py-3 text-sm rounded-2xl",
    lg: "px-8 py-4 text-base rounded-2xl"
  };

  const baseStyle = "flex items-center justify-center gap-2 font-bold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#eef2f6] relative overflow-hidden";
  
  const variants = {
    primary: "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:brightness-110 border border-white/20",
    danger: "bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-lg shadow-red-500/30 hover:shadow-red-500/50 hover:brightness-110 border border-white/20",
    success: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:brightness-110 border border-white/20",
    glass: "bg-white/40 backdrop-blur-md text-slate-700 hover:bg-white/60 border border-white/50 shadow-sm",
    ghost: "bg-transparent hover:bg-slate-100/50 text-slate-600",
    neumorph: "bg-[#eef2f6] text-slate-700 shadow-[-5px_-5px_10px_#ffffff,5px_5px_10px_#d1d9e6] hover:shadow-[-2px_-2px_5px_#ffffff,2px_2px_5px_#d1d9e6] active:shadow-[inset_-3px_-3px_7px_#ffffff,inset_3px_3px_7px_#d1d9e6] border border-white/50"
  };

  return (
    <button className={`${baseStyle} ${sizeClasses[size]} ${variants[variant]} ${className}`} {...props}>
      {/* Shine effect for primary buttons */}
      {['primary', 'danger', 'success'].includes(variant) && (
         <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
      )}
      {icon && <span className={children ? "mr-1" : ""}>{icon}</span>}
      {children}
    </button>
  );
};

// --- Glass Input ---
export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>((props, ref) => (
  <div className="relative group">
    <input 
      ref={ref}
      {...props}
      className={`w-full bg-[#f0f4f9]/50 backdrop-blur-sm rounded-2xl px-5 py-3.5 outline-none 
        shadow-[inset_2px_2px_5px_rgba(163,177,198,0.1),inset_-2px_-2px_5px_rgba(255,255,255,0.5)] 
        focus:shadow-[inset_2px_2px_5px_rgba(59,130,246,0.1),inset_-2px_-2px_5px_rgba(255,255,255,0.8)]
        focus:ring-2 focus:ring-blue-400/20 transition-all text-slate-800 placeholder:text-slate-400 border border-white/40 ${props.className}`}
    />
  </div>
));
Input.displayName = "Input";

// --- Modal ---
export const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }: { isOpen: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; }) => {
  if (!isOpen) return null;
  return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-4">
          <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white/80 backdrop-blur-2xl rounded-3xl p-8 w-full max-w-md shadow-2xl border border-white/60 relative"
          >
              <button onClick={onClose} className="absolute top-6 left-6 text-slate-400 hover:text-red-500 transition-colors">
                <X size={20} />
              </button>
              <div className="flex items-center justify-center w-16 h-16 bg-red-50 rounded-2xl mb-6 mx-auto text-red-500 shadow-inner">
                  <AlertTriangle size={32} /> 
              </div> 
              <h3 className="text-2xl font-black text-center text-slate-800 mb-2">{title}</h3>
              <p className="text-center text-slate-500 mb-8 leading-relaxed font-medium">{message}</p>
              <div className="flex gap-4 justify-center">
                  <Button variant="glass" onClick={onClose} className="flex-1">إلغاء</Button>
                  <Button variant="danger" onClick={onConfirm} className="flex-1 shadow-red-500/20">حذف نهائي</Button>
              </div>
          </motion.div>
      </div>
  )
}

// --- Toast ---
export interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info' | 'warning';
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'info', onClose }) => {
  const colors = {
    success: 'bg-emerald-500 text-white',
    error: 'bg-red-500 text-white',
    info: 'bg-blue-500 text-white',
    warning: 'bg-amber-500 text-white'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, x: '-50%' }}
      animate={{ opacity: 1, y: 0, x: '-50%' }}
      exit={{ opacity: 0, y: 50, x: '-50%' }}
      className={`fixed bottom-8 left-1/2 z-[200] px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 ${colors[type]}`}
    >
      <span className="font-bold">{message}</span>
      <button onClick={onClose} className="hover:opacity-70">
        <X size={18} />
      </button>
    </motion.div>
  );
};

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'primary';
}

export const ConfirmModal = ({ 
  isOpen, 
  title, 
  message, 
  onConfirm, 
  onCancel, 
  confirmText = 'تأكيد', 
  cancelText = 'إلغاء',
  variant = 'primary'
}: ConfirmModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl border border-white/60"
      >
        <h3 className="text-2xl font-black text-slate-800 mb-2">{title}</h3>
        <p className="text-slate-500 mb-8 leading-relaxed">{message}</p>
        
        <div className="flex gap-3">
          <Button 
            variant={variant === 'danger' ? 'danger' : 'primary'} 
            className="flex-1 py-3" 
            onClick={onConfirm}
          >
            {confirmText}
          </Button>
          <Button 
            variant="glass" 
            className="flex-1 py-3" 
            onClick={onCancel}
          >
            {cancelText}
          </Button>
        </div>
      </motion.div>
    </div>
  );
};
