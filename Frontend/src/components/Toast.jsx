import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, X } from "lucide-react";
import "./toast.scss";

const DEFAULT_DURATION = 4200;

export default function Toast({ toast, onClose, duration = DEFAULT_DURATION }) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => {
      onClose?.();
    }, duration);
    return () => window.clearTimeout(timer);
  }, [toast, duration, onClose]);

  const isError = toast?.tone === "error";

  return createPortal(
    <div className="pw-toast-region" aria-live={isError ? "assertive" : "polite"}>
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className={`pw-toast pw-toast--${toast.tone || "success"}`}
            role={isError ? "alert" : "status"}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="pw-toast__icon" aria-hidden="true">
              {isError ? <AlertCircle size={15} strokeWidth={1.8} /> : <Check size={15} strokeWidth={2.2} />}
            </span>

            <div className="pw-toast__body">
              <span className="pw-toast__title">{toast.title}</span>
              {toast.message && <p className="pw-toast__message">{toast.message}</p>}
            </div>

            <button
              type="button"
              className="pw-toast__close"
              onClick={onClose}
              aria-label="Dismiss notification"
            >
              <X size={14} strokeWidth={1.8} aria-hidden="true" />
            </button>

            <motion.i
              className="pw-toast__progress"
              aria-hidden="true"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: duration / 1000, ease: "linear" }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );
}
