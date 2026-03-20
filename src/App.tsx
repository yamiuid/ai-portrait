import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider, useApp } from './hooks/useApp';
import LandingPage from './components/LandingPage';
import UploadStep from './components/UploadStep';
import TemplateStep from './components/TemplateStep';
import GeneratingStep from './components/GeneratingStep';
import ResultsStep from './components/ResultsStep';
import ErrorToast from './components/ErrorToast';
import PricingModal from './components/PricingModal';
import AuthModal from './components/AuthModal';

const pageVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
};

function AppContent() {
  const { step, pricingOpen, setPricingOpen, remainingCredits, refreshCredits, authOpen, authPrompt, setAuthOpen, handleAuthSuccess } = useApp();

  return (
    <>
      <ErrorToast />
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        prompt={authPrompt}
      />
      <PricingModal
        open={pricingOpen}
        onClose={() => setPricingOpen(false)}
        onPurchaseComplete={refreshCredits}
        remainingCredits={remainingCredits}
      />
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="min-h-screen"
        >
          {step === 'landing' && <LandingPage />}
          {step === 'upload' && <UploadStep />}
          {step === 'template' && <TemplateStep />}
          {step === 'generating' && <GeneratingStep />}
          {step === 'results' && <ResultsStep />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
