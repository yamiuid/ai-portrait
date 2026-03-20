import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../hooks/useApp';
import { generatePortrait } from '../services/api';

const stages = [
  { pct: 10, text: '正在分析面部特征...' },
  { pct: 25, text: '正在匹配模板参数...' },
  { pct: 40, text: '正在生成形象照...' },
  { pct: 55, text: 'AI 模型处理中...' },
  { pct: 68, text: '正在优化画面细节...' },
  { pct: 78, text: '正在渲染高清图片...' },
  { pct: 85, text: '即将完成...' },
];

export default function GeneratingStep() {
  const { uploadedFile, uploadPreview, selectedTemplate, setGeneratedImages, setStep, setError, tryConsumeCredit, setPricingOpen, user, setAuthOpen } = useApp();
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('准备中...');

  useEffect(() => {
    if (!uploadedFile || !selectedTemplate) return;

    // Consume a credit before generating
    if (!tryConsumeCredit()) {
      if (!user) {
        setAuthOpen(true, '登录后获得 5 次免费生成额度');
      } else {
        setPricingOpen(true);
      }
      setStep('template');
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    stages.forEach((stage, i) => {
      timers.push(setTimeout(() => {
        setProgress(stage.pct);
        setStatusText(stage.text);
      }, 500 + i * 3000));
    });

    generatePortrait({ photo: uploadedFile, templateId: selectedTemplate.id })
      .then((res) => {
        setProgress(100);
        setStatusText('生成完成');
        setTimeout(() => {
          setGeneratedImages(res.images);
          setStep('results');
        }, 600);
      })
      .catch(() => {
        setError('生成失败，请重试。建议更换照片后再次尝试。');
        setStep('template');
      });

    return () => timers.forEach(clearTimeout);
  }, [uploadedFile, selectedTemplate, setGeneratedImages, setStep, setError, tryConsumeCredit, setPricingOpen, user, setAuthOpen]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6"
         style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 45%, #eef1fb 0%, #f6f7fb 70%)' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-xs w-full text-center"
      >
        {/* Morphing blob container */}
        <div className="relative w-40 h-40 mx-auto mb-10">
          {/* Pulsing rings */}
          <div className="absolute inset-0 ring-pulse rounded-full border-2 border-brand-200" />
          <div className="absolute inset-[-8px] ring-pulse rounded-full border border-brand-100" style={{ animationDelay: '0.5s' }} />

          {/* Morphing blob background */}
          <div className="absolute inset-2 morph-blob bg-gradient-to-br from-brand-100 to-brand-50 opacity-60" />

          {/* Center content - photo + template */}
          <div className="absolute inset-0 flex items-center justify-center gap-2">
            {uploadPreview && (
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg shadow-brand-200/40 border-2 border-white"
              >
                <img src={uploadPreview} alt="" className="w-full h-full object-cover" />
              </motion.div>
            )}

            {/* Arrow dots */}
            <div className="flex items-center gap-0.5 mx-1">
              {[0, 1, 2].map((d) => (
                <motion.div
                  key={d}
                  animate={{ opacity: [0.2, 1, 0.2] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: d * 0.2 }}
                  className="w-1 h-1 rounded-full bg-brand-400"
                />
              ))}
            </div>

            {selectedTemplate && (
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg shadow-brand-200/40 border-2 border-white"
                style={{ background: selectedTemplate.gradient }}
              >
                <svg viewBox="0 0 80 80" className="w-full h-full opacity-20">
                  <ellipse cx="40" cy="28" rx="13" ry="16" fill="white" />
                  <ellipse cx="40" cy="62" rx="20" ry="22" fill="white" />
                </svg>
              </motion.div>
            )}
          </div>
        </div>

        {/* Status */}
        <motion.h2
          key={statusText}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-lg font-bold text-surface-900"
        >
          {statusText}
        </motion.h2>
        <p className="mt-2 text-sm text-surface-400">
          {selectedTemplate?.name && `模板：${selectedTemplate.name}`}
        </p>

        {/* Progress */}
        <div className="mt-8 w-full">
          <div className="flex justify-between text-xs mb-2">
            <span className="text-surface-400">生成进度</span>
            <span className="text-brand-600 font-semibold" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              {progress}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-surface-100 overflow-hidden">
            <motion.div
              className="h-full progress-bar"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
        </div>

        <p className="mt-8 text-xs text-surface-300">
          正在全力生成中，请勿关闭页面
        </p>
      </motion.div>
    </div>
  );
}
