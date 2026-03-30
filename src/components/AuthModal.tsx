import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';
import { registerWithEmail, loginWithEmail, loginWithGoogle, type User } from '../services/auth';
import { cn } from '../lib/utils';

type AuthMode = 'login' | 'register';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
  /** Optional message displayed above the form */
  prompt?: string;
}

export default function AuthModal({ open, onClose, onAuthSuccess, prompt }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setName('');
    setError(null);
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setError(null);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      let result;
      if (mode === 'register') {
        result = await registerWithEmail(email, password, name);
      } else {
        result = await loginWithEmail(email, password);
      }

      if (result.ok) {
        resetForm();
        onAuthSuccess(result.user);
      } else {
        setError(result.error);
      }
    } catch {
      setError('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);

    try {
      const result = await loginWithGoogle();
      if (!result.ok) {
        setError(result.error);
        setLoading(false);
      }
      // If ok, browser will redirect to Google OAuth — no further action needed
    } catch {
      setError('网络错误，请重试');
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[110] flex items-center justify-center p-4"
          onClick={onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-surface-100 hover:bg-surface-200
                         flex items-center justify-center transition-colors z-10"
            >
              <X className="w-4 h-4 text-surface-500" />
            </button>

            {/* Header */}
            <div className="px-8 pt-8 pb-2 text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-50 mb-4">
                <UserIcon className="w-6 h-6 text-brand-600" />
              </div>
              <h2 className="font-display text-xl font-bold text-surface-900">
                {mode === 'login' ? '登录账号' : '注册账号'}
              </h2>
              {prompt && (
                <p className="mt-2 text-sm text-brand-600 font-medium">{prompt}</p>
              )}
              <p className="mt-1.5 text-[13px] text-surface-400">
                {mode === 'login'
                  ? '登录后即可获得 5 次免费生成额度'
                  : '注册即送 5 次免费生成额度'}
              </p>
            </div>

            {/* Content */}
            <div className="px-8 py-6">
              {/* Google login button */}
              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl
                           border border-surface-200 bg-white hover:bg-surface-50
                           text-[14px] font-medium text-surface-700
                           transition-all duration-200 hover:shadow-sm disabled:opacity-50"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                使用 Google 账号登录
              </button>

              {/* Divider */}
              <div className="my-5 flex items-center gap-3">
                <div className="flex-1 h-px bg-surface-200" />
                <span className="text-[12px] text-surface-300 font-medium">或使用邮箱</span>
                <div className="flex-1 h-px bg-surface-200" />
              </div>

              {/* Email form */}
              <form onSubmit={handleEmailSubmit} className="space-y-3.5">
                {/* Name field (register only) */}
                <AnimatePresence mode="wait">
                  {mode === 'register' && (
                    <motion.div
                      key="name-field"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="relative">
                        <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-300" />
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="您的名字"
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 bg-surface-50/50
                                     text-sm text-surface-800 placeholder:text-surface-300
                                     focus:outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-100
                                     transition-all duration-200"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-300" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="邮箱地址"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 bg-surface-50/50
                               text-sm text-surface-800 placeholder:text-surface-300
                               focus:outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-100
                               transition-all duration-200"
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-300" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? '设置密码（至少 6 位）' : '密码'}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 bg-surface-50/50
                               text-sm text-surface-800 placeholder:text-surface-300
                               focus:outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-100
                               transition-all duration-200"
                  />
                </div>

                {/* Error message */}
                <AnimatePresence>
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="text-[13px] text-red-500 font-medium px-1"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading}
                  className={cn(
                    'w-full py-3 rounded-xl text-[14px] font-semibold text-white',
                    'bg-brand-600 hover:bg-brand-700 transition-all duration-200',
                    'shadow-md shadow-brand-600/20 hover:shadow-lg hover:shadow-brand-600/30',
                    'flex items-center justify-center gap-2',
                    'disabled:opacity-50 disabled:cursor-not-allowed'
                  )}
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      {mode === 'login' ? '登录' : '注册'}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Toggle mode */}
              <p className="mt-5 text-center text-[13px] text-surface-400">
                {mode === 'login' ? (
                  <>
                    还没有账号？{' '}
                    <button
                      onClick={() => switchMode('register')}
                      className="text-brand-600 font-medium hover:text-brand-700 transition-colors"
                    >
                      立即注册
                    </button>
                  </>
                ) : (
                  <>
                    已有账号？{' '}
                    <button
                      onClick={() => switchMode('login')}
                      className="text-brand-600 font-medium hover:text-brand-700 transition-colors"
                    >
                      登录
                    </button>
                  </>
                )}
              </p>
            </div>

            {/* Footer */}
            <div className="px-8 pb-6 text-center">
              <p className="text-[11px] text-surface-300">
                登录即表示同意我们的服务条款和隐私政策
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
