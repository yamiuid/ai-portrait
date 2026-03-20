import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, AlertCircle, ArrowRight, X, Sun, User, EyeOff, Maximize } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { cn } from '../lib/utils';
import StepHeader from './StepHeader';

const MAX_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png'];

const tips = [
  { icon: Sun, text: '选择光线充足的环境', color: '#f59e0b' },
  { icon: User, text: '面部正对镜头，表情自然', color: '#6384ff' },
  { icon: EyeOff, text: '避免佩戴墨镜或大面积遮挡', color: '#ef4444' },
  { icon: Maximize, text: '建议使用半身或大头照', color: '#10b981' },
];

export default function UploadStep() {
  const { setUploadedFile, uploadPreview, setStep, goBack } = useApp();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(uploadPreview);
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((f: File): string | null => {
    if (!ACCEPTED_TYPES.includes(f.type)) return '请上传 JPG 或 PNG 格式的图片';
    if (f.size > MAX_SIZE) return '图片大小不能超过 10MB';
    return null;
  }, []);

  const handleFile = useCallback(
    (f: File) => {
      const err = validateFile(f);
      if (err) { setError(err); return; }
      setError(null);
      setFile(f);
      setPreview(URL.createObjectURL(f));
    },
    [validateFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleConfirm = () => {
    if (file && preview) {
      setUploadedFile(file, preview);
      setStep('template');
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f7fb] flex flex-col">
      <StepHeader currentStep={1} totalSteps={3} onBack={goBack} />

      <main className="flex-1 flex items-start justify-center px-6 pt-10 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-2xl"
        >
          {/* Title */}
          <div className="text-center mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-surface-900">
              上传您的照片
            </h2>
            <p className="mt-2 text-surface-400 text-sm">
              上传一张清晰正脸照片，AI 将基于此照片生成形象照
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Upload Zone - takes 3 columns */}
            <div className="lg:col-span-3">
              {!preview ? (
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => inputRef.current?.click()}
                  className={cn('upload-zone cursor-pointer p-10 sm:p-14 text-center min-h-[320px] flex flex-col items-center justify-center', isDragging && 'dragging')}
                >
                  <input ref={inputRef} type="file" accept=".jpg,.jpeg,.png" onChange={handleInputChange} className="hidden" />

                  <motion.div
                    animate={isDragging ? { scale: 1.1, rotate: 3 } : { scale: 1, rotate: 0 }}
                    className={cn(
                      'w-20 h-20 rounded-2xl flex items-center justify-center mb-5 transition-colors duration-300',
                      isDragging ? 'bg-brand-50' : 'bg-surface-50'
                    )}
                  >
                    <ImagePlus className={cn('w-9 h-9 transition-colors', isDragging ? 'text-brand-500' : 'text-surface-300')} strokeWidth={1.5} />
                  </motion.div>

                  <p className="text-surface-700 font-semibold text-base">
                    {isDragging ? '松开即可上传' : '拖拽照片到这里'}
                  </p>
                  <p className="mt-1.5 text-surface-400 text-sm">
                    或 <span className="text-brand-600 font-medium">点击选择文件</span>
                  </p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-surface-300">
                    <span>JPG / PNG</span>
                    <span className="w-1 h-1 rounded-full bg-surface-200" />
                    <span>最大 10 MB</span>
                  </div>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative rounded-2xl overflow-hidden bg-white shadow-lg shadow-black/5"
                >
                  <div className="relative bg-surface-50">
                    <img
                      src={preview}
                      alt="上传预览"
                      className="w-full max-h-[420px] object-contain"
                    />
                    {/* Overlay gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
                    <button
                      onClick={clearFile}
                      className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-black/40 backdrop-blur-md
                                 flex items-center justify-center text-white hover:bg-black/60 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-4 flex items-center justify-between border-t border-surface-100">
                    <div>
                      <p className="text-sm font-medium text-surface-700 truncate max-w-[200px]">{file?.name}</p>
                      <p className="text-xs text-surface-400 mt-0.5">
                        {file ? `${Math.max(0.1, file.size / 1024 / 1024).toFixed(1)} MB` : ''}
                      </p>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full bg-green-50 text-green-600 font-medium">
                      已就绪
                    </span>
                  </div>
                </motion.div>
              )}

              {/* Error */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-100"
                >
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <p className="text-sm text-red-600">{error}</p>
                </motion.div>
              )}

              {/* Actions */}
              {preview && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 flex gap-3"
                >
                  <button onClick={clearFile} className="btn-secondary flex-1 py-3">
                    重新选择
                  </button>
                  <button onClick={handleConfirm} className="btn-primary flex-[2] py-3.5 text-[15px] whitespace-nowrap">
                    选择模板
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </div>

            {/* Tips Panel - takes 2 columns */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl border border-surface-200/60 p-5 sticky top-24">
                <h3 className="text-sm font-semibold text-surface-800 mb-4">
                  照片要求
                </h3>
                <div className="space-y-3.5">
                  {tips.map((tip, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.08 }}
                      className="flex items-start gap-3"
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{ background: `${tip.color}10` }}
                      >
                        <tip.icon className="w-4 h-4" style={{ color: tip.color }} strokeWidth={1.8} />
                      </div>
                      <p className="text-[13px] text-surface-500 leading-relaxed pt-1">{tip.text}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Good vs Bad examples */}
                <div className="mt-6 pt-5 border-t border-surface-100">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="aspect-square rounded-xl bg-surface-50 border border-surface-100 flex items-center justify-center relative overflow-hidden">
                        <svg viewBox="0 0 80 80" className="w-12 h-12 text-surface-300">
                          <circle cx="40" cy="30" r="14" fill="currentColor" opacity="0.4" />
                          <ellipse cx="40" cy="65" rx="22" ry="20" fill="currentColor" opacity="0.3" />
                        </svg>
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                            <path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        </div>
                      </div>
                      <p className="text-[11px] text-surface-400 text-center mt-2">正脸、清晰、光线好</p>
                    </div>
                    <div>
                      <div className="aspect-square rounded-xl bg-surface-50 border border-surface-100 flex items-center justify-center relative overflow-hidden">
                        <svg viewBox="0 0 80 80" className="w-12 h-12 text-surface-300 opacity-50 -rotate-12">
                          <circle cx="25" cy="30" r="10" fill="currentColor" opacity="0.4" />
                          <circle cx="55" cy="35" r="10" fill="currentColor" opacity="0.3" />
                          <ellipse cx="40" cy="65" rx="30" ry="18" fill="currentColor" opacity="0.2" />
                        </svg>
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
                          <X className="w-3 h-3 text-white" strokeWidth={3} />
                        </div>
                      </div>
                      <p className="text-[11px] text-surface-400 text-center mt-2">多人、遮挡、模糊</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
