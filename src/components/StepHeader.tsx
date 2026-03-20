import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

interface StepHeaderProps {
  currentStep: number;
  totalSteps: number;
  onBack: () => void;
  rightAction?: React.ReactNode;
}

export default function StepHeader({ currentStep, totalSteps, onBack, rightAction }: StepHeaderProps) {
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-surface-200/50">
      {/* Progress track */}
      <div className="h-[3px] bg-surface-100">
        <motion.div
          className="h-full bg-gradient-to-r from-brand-600 to-brand-400"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <div className="px-6 py-4 flex items-center max-w-5xl mx-auto w-full">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-surface-400 hover:text-surface-700 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span className="text-[13px] font-medium">返回</span>
        </button>

        <div className="flex-1 flex items-center justify-center gap-3">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold transition-all duration-300 ${
                  i + 1 < currentStep
                    ? 'bg-brand-600 text-white'
                    : i + 1 === currentStep
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                    : 'bg-surface-100 text-surface-400'
                }`}
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                {i + 1 < currentStep ? (
                  <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              {i < totalSteps - 1 && (
                <div
                  className={`w-8 h-[2px] rounded transition-colors duration-300 ${
                    i + 1 < currentStep ? 'bg-brand-400' : 'bg-surface-100'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="w-16 flex justify-end">
          {rightAction}
        </div>
      </div>
    </div>
  );
}
