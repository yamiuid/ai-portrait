import { motion } from 'framer-motion';
import { ArrowRight, Upload, Palette, Download, Zap, LogIn, LogOut } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { getUserInitial } from '../services/auth';

const showcaseItems = [
  {
    gradient: 'linear-gradient(160deg, #f0f2f5 0%, #dde1ea 100%)',
    label: '白底证件照',
    tag: '证件照',
    cover: '/covers/tpl_001.jpg',
  },
  {
    gradient: 'linear-gradient(160deg, #3a7bd5 0%, #2868c0 100%)',
    label: '蓝底证件照',
    tag: '证件照',
    cover: '/covers/tpl_002.jpg',
  },
  {
    gradient: 'linear-gradient(160deg, #1e2d3d 0%, #2c3e50 100%)',
    label: '商务正装',
    tag: '商务',
    cover: '/covers/tpl_003.jpg',
  },
  {
    gradient: 'linear-gradient(160deg, #5a6478 0%, #7a869e 100%)',
    label: '高级灰背景',
    tag: '商务',
    cover: '/covers/tpl_004.jpg',
  },
  {
    gradient: 'linear-gradient(160deg, #c9a882 0%, #e0c9a8 100%)',
    label: '教师形象照',
    tag: '职业',
    cover: '/covers/tpl_005.jpg',
  },
  {
    gradient: 'linear-gradient(160deg, #7c6daa 0%, #a18cd1 100%)',
    label: '社交头像',
    tag: '通用',
    cover: '/covers/tpl_008.jpg',
  },
];

// Showcase cards use real cover images from /public/covers/

export default function LandingPage() {
  const { setStep, user, setAuthOpen, handleLogout } = useApp();

  const steps = [
    { icon: Upload, title: '上传照片', desc: '支持 JPG / PNG 格式', color: '#6384ff' },
    { icon: Palette, title: '选择模板', desc: '8 种专业风格', color: '#8b5cf6' },
    { icon: Zap, title: 'AI 生成', desc: '智能生成 4 张方案', color: '#4f78ff' },
    { icon: Download, title: '下载成片', desc: '高清 JPG 一键保存', color: '#3b82f6' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* ===== DARK HERO ===== */}
      <section className="hero-bg relative flex flex-col">
        <div className="grid-pattern" />
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />

        {/* Header */}
        <header className="relative z-10 px-6 py-5 flex items-center justify-between max-w-6xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 flex items-center justify-center">
              <Zap className="w-4 h-4 text-blue-300" />
            </div>
            <span className="font-body text-[15px] font-semibold text-white/90 tracking-wide">
              AI形象照
            </span>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.1]">
                  <div className="w-6 h-6 rounded-full bg-brand-500 flex items-center justify-center text-[11px] font-bold text-white">
                    {getUserInitial(user)}
                  </div>
                  <span className="text-[13px] text-white/70 font-medium hidden sm:block">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="text-sm text-white/40 hover:text-white/70 transition-colors hidden sm:flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  退出
                </button>
              </>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="text-sm text-white/50 hover:text-white/80 transition-colors hidden sm:flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                登录 / 注册
              </button>
            )}
          </div>
        </header>

        {/* Hero Content */}
        <div className="relative z-10 flex flex-col items-center px-6 pt-6 sm:pt-10 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="text-center max-w-3xl"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08] mb-5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[13px] text-white/60 font-medium tracking-wide" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                AI-Powered Portrait Generator
              </span>
            </motion.div>

            {/* Title */}
            <h1 className="font-display text-[2.25rem] sm:text-[3rem] lg:text-[3.5rem] font-bold leading-[1.15] tracking-tight">
              <span className="text-white">一张照片</span>
              <br />
              <span className="bg-gradient-to-r from-blue-300 via-blue-200 to-indigo-300 bg-clip-text text-transparent">
                生成专业形象照
              </span>
            </h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="mt-4 text-[15px] text-white/40 leading-relaxed max-w-md mx-auto"
            >
              无需摄影棚，无需修图。选择模板，AI 即刻为你生成多套专业级形象照方案。
            </motion.p>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
              className="mt-7 flex items-center justify-center gap-4"
            >
              <button
                onClick={() => setStep('upload')}
                className="group relative px-8 py-3.5 rounded-2xl text-base font-medium text-white overflow-hidden
                           bg-gradient-to-r from-blue-500 to-indigo-500
                           shadow-[0_4px_24px_rgba(79,120,255,0.35)]
                           hover:shadow-[0_8px_40px_rgba(79,120,255,0.45)]
                           hover:-translate-y-0.5 active:translate-y-0
                           transition-all duration-300 flex items-center gap-3"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative">立即生成</span>
                <ArrowRight className="w-5 h-5 relative group-hover:translate-x-1 transition-transform" />
              </button>
              <span className="text-sm text-white/25 hidden sm:block">
                {user ? '已登录，享 5 次免费生成' : '注册送 5 次免费生成'}
              </span>
            </motion.div>
          </motion.div>

          {/* Showcase carousel - visible on screen */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 w-full max-w-4xl overflow-hidden"
          >
            <div className="flex gap-3 sm:gap-4 justify-center">
              {showcaseItems.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + i * 0.06, duration: 0.5 }}
                  className="showcase-card flex-shrink-0 w-[100px] sm:w-[120px] lg:w-[135px] aspect-[3/4] shadow-xl shadow-black/20"
                  style={{ background: item.gradient }}
                >
                  <img src={item.cover} alt={item.label} className="absolute inset-0 w-full h-full object-cover" />
                  <div className="label">{item.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Spacer for curve */}
          <div className="h-12 sm:h-16" />
        </div>

        {/* Bottom curve */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" className="w-full block">
            <path d="M0 60 C360 10, 1080 10, 1440 60 L1440 60 L0 60 Z" fill="#f6f7fb" />
          </svg>
        </div>
      </section>

      {/* ===== STEPS SECTION ===== */}
      <section className="px-6 py-16 bg-[#f6f7fb]">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-surface-900">
              简单四步，完成专业形象照
            </h2>
            <p className="mt-3 text-surface-400 text-sm">整个过程不超过一分钟</p>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="relative bg-white rounded-2xl p-6 border border-surface-200/60
                           hover:border-surface-300/60 hover:shadow-lg hover:-translate-y-1
                           transition-all duration-300 group"
              >
                {/* Step number */}
                <span
                  className="absolute -top-3 -right-2 text-[3.5rem] font-bold leading-none opacity-[0.04] font-display select-none"
                  style={{ fontFamily: "'DM Sans', sans-serif" }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>

                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
                  style={{ background: `${step.color}12` }}
                >
                  <step.icon className="w-5 h-5" style={{ color: step.color }} strokeWidth={1.8} />
                </div>
                <h3 className="text-[15px] font-semibold text-surface-800">{step.title}</h3>
                <p className="mt-1.5 text-xs text-surface-400 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Bottom CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-14 text-center"
          >
            <button
              onClick={() => setStep('upload')}
              className="btn-primary text-[15px] px-10 py-3.5"
            >
              开始制作
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-xs text-surface-400 bg-[#f6f7fb]" role="contentinfo">
        <p>AI形象照生成工具 / 照片仅用于生成，不会被存储</p>
        <nav className="mt-3 flex items-center justify-center gap-4 text-surface-300" aria-label="SEO links">
          <a href="/" className="hover:text-surface-500 transition-colors">AI形象照</a>
          <span className="w-1 h-1 rounded-full bg-surface-200" />
          <a href="/" className="hover:text-surface-500 transition-colors">在线证件照</a>
          <span className="w-1 h-1 rounded-full bg-surface-200" />
          <a href="/" className="hover:text-surface-500 transition-colors">AI写真生成</a>
        </nav>
      </footer>
    </div>
  );
}
