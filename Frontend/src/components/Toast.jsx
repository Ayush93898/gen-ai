import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, Download, X } from "lucide-react";
import "./toast.scss";

const DEFAULT_DURATION = 4200;

export default function Toast({ toast, onClose, duration = DEFAULT_DURATION }) {
  const reduceMotion = useReducedMotion();
  const isLoading = toast?.tone === "loading";
  const isError = toast?.tone === "error";
  const autoDismiss = toast?.autoDismiss !== false && !isLoading;
  const effectiveDuration = toast?.duration || duration;

  useEffect(() => {
    if (!toast || !autoDismiss) return undefined;
    const timer = window.setTimeout(() => {
      onClose?.();
    }, effectiveDuration);
    return () => window.clearTimeout(timer);
  }, [toast, autoDismiss, effectiveDuration, onClose]);

  return createPortal(
    <div className="pw-toast-region" aria-live={isError ? "assertive" : "polite"}>
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            className={`pw-toast pw-toast--${toast.tone || "success"}`}
            role={isError ? "alert" : "status"}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : isError
                  ? { opacity: 0, x: 24, y: 8 }
                  : { opacity: 0, y: 18, scale: 0.98 }
            }
            animate={
              reduceMotion
                ? { opacity: 1 }
                : isError
                  ? { opacity: 1, x: [10, -6, 3, 0], y: 0 }
                  : { opacity: 1, y: 0, scale: 1 }
            }
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: isError ? 0.36 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="pw-toast__icon" aria-hidden="true">
              {isError ? (
                <AlertCircle size={15} strokeWidth={1.8} />
              ) : isLoading ? (
                <Download size={15} strokeWidth={1.8} className="pw-toast__pulse-icon" />
              ) : (
                <Check size={15} strokeWidth={2.2} />
              )}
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

            {autoDismiss ? (
              <motion.i
                key={`bar-${toast.id}`}
                className="pw-toast__progress"
                aria-hidden="true"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: effectiveDuration / 1000, ease: "linear" }}
              />
            ) : (
              <span className="pw-toast__indeterminate" aria-hidden="true">
                <i />
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );
}
