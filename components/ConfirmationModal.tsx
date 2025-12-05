
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, title, message, onConfirm, onCancel }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-white dark:bg-neutral-900 w-full max-w-md rounded-2xl shadow-2xl p-8 border border-white/20 z-10"
          >
            <h3 className="font-serif text-2xl font-bold text-charcoal dark:text-white mb-4">{title}</h3>
            <p className="text-charcoal/70 dark:text-white/70 mb-8 leading-relaxed">
              {message}
            </p>
            <div className="flex gap-4 justify-end">
              <button 
                onClick={onCancel}
                className="px-6 py-3 rounded-xl font-medium text-charcoal/70 dark:text-white/70 hover:bg-stone-100 dark:hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={onConfirm}
                className="px-6 py-3 rounded-xl font-bold bg-maroon dark:bg-gold text-white dark:text-maroon hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <Check size={18} /> Confirm
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
