import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, RefreshCw, Check, X, ZoomIn, Sparkles, Crown, Lock } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { downloadImage } from '../services/api';
import { cn } from '../lib/utils';
import StepHeader from './StepHeader';

export default function ResultsStep() {
  const { generatedImages, selectedTemplate, setStep, reset, showWatermark, setPricingOpen, remainingCredits, user, setAuthOpen } = useApp();
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const toggleSelect = (index: number) => {
    setSelectedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const handleDownload = () => {
    if (showWatermark) {
      setPricingOpen(true);
      return;
    }
    selectedIndices.forEach((idx) => {
      const img = generatedImages[idx];
      if (img) downloadImage(img, `${selectedTemplate?.name || 'portrait'}_${idx + 1}.jpg`);
    });
  };

  const handleSingleDownload = (img: string, index: number) => {
    if (showWatermark) {
      setPricingOpen(true);
      return;
    }
    downloadImage(img, `${selectedTemplate?.name || 'portrait'}_${index + 1}.jpg`);
  };

  return (
    <div className="min-h-screen bg-[#f6f7fb] flex flex-col">
      <StepHeader
        currentStep={3}
        totalSteps={3}
        onBack={() => setStep('template')}
        rightAction={
          <button onClick={reset} className="text-[13px] text-surface-400 hover:text-surface-600 transition-colors">
            重新开始
          </button>
        }
      />

      <main className="flex-1 px-6 pt-8 pb-36 max-w-5xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 15, stiffness: 200 }}
              className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-green-50 mb-4"
            >
              <Sparkles className="w-6 h-6 text-green-600" />
            </motion.div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-surface-900">
              生成完成
            </h2>
            <p className="mt-2 text-surface-400 text-sm">
              为您生成了 {generatedImages.length} 套方案，点击选择后下载
            </p>

            {selectedTemplate && (
              <div className="mt-4 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-surface-200/80 shadow-sm">
                <div className="w-5 h-5 rounded" style={{ background: selectedTemplate.gradient }} />
                <span className="text-xs text-surface-500 font-medium">{selectedTemplate.name}</span>
              </div>
            )}
          </div>

          {/* Watermark notice for free users */}
          {showWatermark && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 mx-auto max-w-lg"
            >
              <div className="flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60">
                <Crown className="w-5 h-5 text-amber-500 shrink-0" />
                <div className="flex-1">
                  <p className="text-[13px] font-medium text-amber-800">当前为免费版，下载图片带水印</p>
                  <p className="text-[11px] text-amber-600/70 mt-0.5">升级后可下载无水印高清原图</p>
                </div>
                <button
                  onClick={() => setPricingOpen(true)}
                  className="shrink-0 px-4 py-1.5 rounded-xl bg-amber-500 text-white text-[12px] font-semibold
                             hover:bg-amber-600 transition-colors shadow-sm shadow-amber-500/20"
                >
                  立即升级
                </button>
              </div>
            </motion.div>
          )}

          {/* Grid */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {generatedImages.map((img, i) => {
              const isSelected = selectedIndices.has(i);
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  onClick={() => toggleSelect(i)}
                  className={cn('result-card', isSelected && 'selected')}
                >
                  <div className="aspect-[3/4] relative group overflow-hidden">
                    <img src={img} alt={`方案 ${i + 1}`} className="w-full h-full object-cover" />

                    {/* Watermark overlay for free users */}
                    {showWatermark && (
                      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
                        <div className="absolute inset-0" style={{
                          backgroundImage: `repeating-linear-gradient(
                            -45deg,
                            transparent,
                            transparent 80px,
                            rgba(255,255,255,0.08) 80px,
                            rgba(255,255,255,0.08) 81px
                          )`
                        }} />
                        <div className="-rotate-[30deg] select-none">
                          <p className="text-white/30 text-lg font-bold tracking-widest whitespace-nowrap"
                             style={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}>
                            AI形象照
                          </p>
                          <p className="text-white/20 text-[10px] tracking-wider text-center mt-1">
                            ai-portrait.com
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-all duration-300 flex items-center justify-center">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={(e) => { e.stopPropagation(); setLightboxIndex(i); }}
                        className="opacity-0 group-hover:opacity-100 transition-all duration-300 w-11 h-11 rounded-xl
                                   bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg
                                   translate-y-2 group-hover:translate-y-0"
                      >
                        <ZoomIn className="w-5 h-5 text-surface-700" />
                      </motion.button>
                    </div>

                    {/* Selection checkbox */}
                    <div
                      className={cn(
                        'absolute top-3 right-3 w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200',
                        isSelected
                          ? 'bg-brand-600 shadow-lg shadow-brand-600/30'
                          : 'bg-white/60 backdrop-blur-md border border-white/40'
                      )}
                    >
                      {isSelected && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                    </div>

                    {/* Scheme label */}
                    <div className="absolute bottom-3 left-3">
                      <span className="text-[11px] px-2.5 py-1 rounded-lg bg-black/25 backdrop-blur-sm text-white/90 font-medium"
                            style={{ fontFamily: "'DM Sans', sans-serif" }}>
                        #{String(i + 1).padStart(2, '0')}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 flex items-center justify-between">
                    <span className="text-[13px] font-medium text-surface-700">方案 {i + 1}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSingleDownload(img, i);
                      }}
                      className="text-[12px] text-brand-600 hover:text-brand-700 flex items-center gap-1.5 font-medium
                                 hover:bg-brand-50 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      {showWatermark ? <Lock className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                      {showWatermark ? '解锁' : '下载'}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </main>

      {/* Bottom bar */}
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed bottom-0 left-0 right-0 glass-bar px-6 py-4 z-50"
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button onClick={() => {
            if (remainingCredits <= 0) {
              if (!user) { setAuthOpen(true, '登录后获得 5 次免费生成额度'); return; }
              setPricingOpen(true); return;
            }
            setStep('generating');
          }} className="btn-secondary">
            <RefreshCw className="w-4 h-4" />
            再生成一组
          </button>

          <div className="flex items-center gap-4">
            {selectedIndices.size > 0 && (
              <span className="text-[13px] text-surface-400">
                已选 <span className="text-brand-600 font-semibold">{selectedIndices.size}</span> 张
              </span>
            )}
            {showWatermark && (
              <button
                onClick={() => setPricingOpen(true)}
                className="btn-primary bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/25 hover:shadow-amber-500/35"
              >
                <Crown className="w-4 h-4" />
                升级去水印
              </button>
            )}
            <button
              onClick={handleDownload}
              disabled={selectedIndices.size === 0}
              className={cn(
                'btn-primary',
                selectedIndices.size === 0 && 'opacity-40 cursor-not-allowed !shadow-none hover:!translate-y-0'
              )}
            >
              {showWatermark ? <Lock className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              {showWatermark ? '解锁下载' : '下载选中'}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="lightbox-overlay p-6"
            onClick={() => setLightboxIndex(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={generatedImages[lightboxIndex]}
                alt=""
                className="w-full rounded-2xl shadow-2xl shadow-black/40"
              />

              {/* Close */}
              <button
                onClick={() => setLightboxIndex(null)}
                className="absolute -top-4 -right-4 w-10 h-10 rounded-xl bg-white shadow-xl
                           flex items-center justify-center hover:bg-surface-50 transition-colors"
              >
                <X className="w-5 h-5 text-surface-600" />
              </button>

              {/* Actions */}
              <div className="mt-5 flex justify-center gap-3">
                {showWatermark ? (
                  <button
                    onClick={() => setPricingOpen(true)}
                    className="btn-primary bg-gradient-to-r from-amber-500 to-orange-500"
                  >
                    <Crown className="w-4 h-4" />
                    升级去水印下载
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      downloadImage(generatedImages[lightboxIndex], `${selectedTemplate?.name || 'portrait'}_${lightboxIndex + 1}.jpg`)
                    }
                    className="btn-primary"
                  >
                    <Download className="w-4 h-4" />
                    下载此图
                  </button>
                )}
              </div>

              {/* Navigation dots */}
              <div className="mt-4 flex justify-center gap-2">
                {generatedImages.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setLightboxIndex(i)}
                    className={cn(
                      'w-2 h-2 rounded-full transition-all',
                      i === lightboxIndex ? 'bg-white w-6' : 'bg-white/30 hover:bg-white/50'
                    )}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
