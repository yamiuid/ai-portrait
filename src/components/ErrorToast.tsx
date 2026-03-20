import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';
import { useApp } from '../hooks/useApp';

export default function ErrorToast() {
  const { error, setError } = useApp();

  return (
    <AnimatePresence>
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -20, x: '-50%' }}
          className="fixed top-6 left-1/2 z-[200] max-w-md w-[calc(100%-3rem)]"
        >
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100 shadow-lg">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800">生成失败</p>
              <p className="text-xs text-red-600 mt-0.5">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="shrink-0 w-6 h-6 rounded-full hover:bg-red-100 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5 text-red-500" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
