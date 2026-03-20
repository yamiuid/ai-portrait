import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Coins, LogIn } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { templates, CATEGORIES, type Template } from '../data/templates';
import { cn } from '../lib/utils';
import StepHeader from './StepHeader';

export default function TemplateStep() {
  const { setSelectedTemplate, selectedTemplate, setStep, goBack, uploadPreview, remainingCredits, setPricingOpen, showWatermark, user, setAuthOpen } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>('全部');
  const [selected, setSelected] = useState<Template | null>(selectedTemplate);

  const filtered = activeCategory === '全部' ? templates : templates.filter((t) => t.category === activeCategory);

  const handleConfirm = () => {
    if (selected) {
      if (remainingCredits <= 0) {
        // If not logged in, prompt login first (they get 5 credits on login)
        if (!user) {
          setAuthOpen(true, '登录后获得 5 次免费生成额度');
          return;
        }
        setPricingOpen(true);
        return;
      }
      setSelectedTemplate(selected);
      setStep('generating');
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f7fb] flex flex-col">
      <StepHeader currentStep={2} totalSteps={3} onBack={goBack} />

      <main className="flex-1 px-6 pt-8 pb-36 max-w-5xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header with upload preview */}
          <div className="flex flex-col items-center">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-surface-900">
              选择模板风格
            </h2>

            {uploadPreview && (
              <div className="mt-4 flex items-center gap-3 px-4 py-2 rounded-full bg-white border border-surface-200/80 shadow-sm">
                <img src={uploadPreview} alt="" className="w-7 h-7 rounded-full object-cover ring-2 ring-brand-100" />
                <span className="text-xs text-surface-500">照片已就绪</span>
                <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
              </div>
            )}

            {/* Credits indicator */}
            {remainingCredits > 0 ? (
              <button
                onClick={() => user ? setPricingOpen(true) : setAuthOpen(true)}
                className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer bg-amber-50 text-amber-700 border border-amber-200/60 hover:bg-amber-100"
              >
                <Coins className="w-3.5 h-3.5" />
                {`剩余 ${remainingCredits} 次生成额度${showWatermark ? '（带水印）' : ''}`}
                {!user && <span className="text-amber-500 ml-1">| 登录获更多</span>}
              </button>
            ) : !user ? (
              <button
                onClick={() => setAuthOpen(true, '登录后获得 5 次免费生成额度')}
                className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer bg-brand-50 text-brand-600 border border-brand-200/60 hover:bg-brand-100"
              >
                <LogIn className="w-3.5 h-3.5" />
                试用已结束，登录获得 5 次免费额度
              </button>
            ) : (
              <button
                onClick={() => setPricingOpen(true)}
                className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer bg-red-50 text-red-600 border border-red-200/60 hover:bg-red-100"
              >
                <Coins className="w-3.5 h-3.5" />
                额度已用完，点击升级
              </button>
            )}
          </div>

          {/* Category pills */}
          <div className="mt-8 flex items-center justify-center gap-2 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  'px-5 py-2 rounded-full text-[13px] font-medium transition-all duration-250',
                  activeCategory === cat
                    ? 'bg-surface-900 text-white shadow-md shadow-surface-900/20'
                    : 'bg-white text-surface-500 border border-surface-200/80 hover:border-surface-300 hover:text-surface-700 hover:shadow-sm'
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5"
            >
              {filtered.map((tpl, i) => {
                const isSelected = selected?.id === tpl.id;
                return (
                  <motion.div
                    key={tpl.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.4 }}
                    onClick={() => setSelected(tpl)}
                    className={cn('template-card', isSelected && 'selected')}
                  >
                    <div className="aspect-[3/4] relative overflow-hidden" style={{ background: tpl.gradient }}>
                      {tpl.cover ? (
                        <img src={tpl.cover} alt={tpl.name} className="absolute inset-0 w-full h-full object-cover" />
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" />
                      )}

                      {/* Selected checkmark */}
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0, rotate: -30 }}
                          animate={{ scale: 1, rotate: 0 }}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center
                                     shadow-lg shadow-brand-600/40"
                        >
                          <Check className="w-4 h-4 text-white" strokeWidth={3} />
                        </motion.div>
                      )}

                      {/* Category tag */}
                      <div className="absolute bottom-3 left-3">
                        <span className="text-[11px] px-2.5 py-1 rounded-full bg-black/20 backdrop-blur-sm text-white/80 font-medium">
                          {tpl.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5">
                      <h3 className="text-[13px] font-semibold text-surface-800">{tpl.name}</h3>
                      <p className="text-[11px] text-surface-400 mt-0.5">
                        {tpl.aspectRatio} / {tpl.outputSize.split('x').join(' x ')}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </main>

      {/* Bottom bar */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 glass-bar px-6 py-4 z-50"
          >
            <div className="max-w-5xl mx-auto flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl overflow-hidden shadow-sm relative" style={{ background: selected.gradient }}>
                  {selected.cover ? (
                    <img src={selected.cover} alt={selected.name} className="w-full h-full object-cover" />
                  ) : null}
                </div>
                <div>
                  <p className="text-sm font-semibold text-surface-800">{selected.name}</p>
                  <p className="text-xs text-surface-400">{selected.category} / {selected.outputSize}</p>
                </div>
              </div>
              <button onClick={handleConfirm} className="btn-primary">
                {remainingCredits > 0 ? '开始生成' : (!user ? '登录后生成' : '升级后生成')}
                {remainingCredits > 0 ? <ArrowRight className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
