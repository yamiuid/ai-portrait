import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Zap, Crown } from 'lucide-react';
import { PRICING_PLANS, formatPrice, addCredits, type PricingPlan } from '../services/credits';
import { cn } from '../lib/utils';

interface PricingModalProps {
  open: boolean;
  onClose: () => void;
  onPurchaseComplete: () => void;
  remainingCredits: number;
}

export default function PricingModal({ open, onClose, onPurchaseComplete, remainingCredits }: PricingModalProps) {
  const handlePurchase = (plan: PricingPlan) => {
    // TODO: Replace with real Stripe Checkout flow
    // For now, mock the purchase by adding credits directly
    addCredits(plan.id);
    onPurchaseComplete();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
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
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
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
            <div className="px-8 pt-8 pb-6 text-center border-b border-surface-100">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-50 mb-4">
                <Crown className="w-5 h-5 text-brand-600" />
              </div>
              <h2 className="font-display text-2xl font-bold text-surface-900">
                升级获取无水印高清图
              </h2>
              <p className="mt-2 text-sm text-surface-400">
                {remainingCredits > 0
                  ? `您还有 ${remainingCredits} 次免费生成额度（带水印）`
                  : '免费额度已用完，升级后继续使用'}
              </p>
            </div>

            {/* Plans grid */}
            <div className="px-6 py-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {PRICING_PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    className={cn(
                      'relative rounded-2xl border p-5 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5',
                      plan.popular
                        ? 'border-brand-300 bg-brand-50/30 shadow-md shadow-brand-100/50'
                        : 'border-surface-200 bg-white hover:border-surface-300'
                    )}
                  >
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <span className="px-3 py-1 rounded-full bg-brand-600 text-white text-[11px] font-semibold tracking-wide">
                          推荐
                        </span>
                      </div>
                    )}

                    <div className="mb-4">
                      <h3 className="text-[15px] font-semibold text-surface-800">{plan.name}</h3>
                      <div className="mt-2 flex items-baseline gap-1">
                        <span className="text-[11px] text-surface-400">¥</span>
                        <span className="text-3xl font-bold text-surface-900" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                          {formatPrice(plan.price)}
                        </span>
                        {plan.period && (
                          <span className="text-xs text-surface-400">
                            /{plan.period === 'month' ? '月' : '年'}
                          </span>
                        )}
                      </div>
                    </div>

                    <ul className="space-y-2.5 mb-5">
                      {plan.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-[12px] text-surface-500">
                          <Check className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" strokeWidth={2.5} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => handlePurchase(plan)}
                      className={cn(
                        'w-full py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 flex items-center justify-center gap-2',
                        plan.popular
                          ? 'bg-brand-600 text-white hover:bg-brand-700 shadow-md shadow-brand-600/25'
                          : 'bg-surface-100 text-surface-700 hover:bg-surface-200'
                      )}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      立即购买
                    </button>
                  </div>
                ))}
              </div>

              {/* Note */}
              <p className="mt-6 text-center text-[11px] text-surface-300">
                购买后立即生效 / 支持支付宝、微信支付、信用卡 / 如有问题请联系客服
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
