import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from './Icon';
import { LucideIcon } from 'lucide-react';

interface ToastProps {
  show: boolean;
  message: string;
  icon?: LucideIcon;
}

const Toast: React.FC<ToastProps> = ({ show, message, icon }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.3 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2 bg-brand-dark text-white rounded-full shadow-lg z-50"
        >
          {icon && <Icon icon={icon} size={18} />}
          <span className="text-sm font-medium">{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Toast;
