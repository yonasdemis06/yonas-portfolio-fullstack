import { AnimatePresence, motion } from 'framer-motion';

export default function Toast({ message }: { message: string | null }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
            className="glass rounded-full px-5 py-3 text-sm font-semibold shadow-glow"
          >
            <span className="mr-2 text-accent">✓</span>{message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
