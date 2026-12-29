import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";
import SplitButton from "./SplitButton";

const DRAWER_LINKS = [
  { label: "Home", to: "/" },
  { label: "How it works", to: "/how-it-works" },
  { label: "Preparation guide", to: "/guide" },
  { label: "Frequently asked questions", to: "/faq" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

/**
 * Shared full-bleed architectural header bar + slide-out navigation drawer.
 * Supports `overlay` mode (transparent over hero imagery, solid on scroll)
 * and `solid` mode (info pages, loaders, secondary screens).
 */
export default function SiteHeader({ overlay = false, showProgress = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { scrollYProgress } = useScroll();
  const progressX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 36,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (!overlay) return undefined;
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const solid = overlay ? scrolled : true;
  const useLightTone = overlay && !solid;

  return (
    <>
      <header
        className={`fs-header${solid ? " is-solid" : ""}${overlay ? " is-overlay" : " is-static"}`}
      >
        <div className="fs-header__left">
          <div className="fs-header__box">
            <button
              type="button"
              className="fs-menu-btn"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="prepwise-drawer"
            >
              <Menu size={14} strokeWidth={1.8} aria-hidden="true" />
              <span>Menu</span>
            </button>
            <ThemeToggle tone={useLightTone ? "light" : "auto"} />
          </div>
        </div>

        <div className="fs-header__center">
          <Brand tone={useLightTone ? "light" : "auto"} />
        </div>

        <div className="fs-header__right">
          <Link className="fs-header__signin" to="/login">
            Sign in
          </Link>
          <Link
            className="fs-header__start"
            to="/register"
            aria-label="Create account"
            title="Create account"
          >
            <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
          </Link>
        </div>

        {showProgress && (
          <motion.div
            className="fs-header__progress"
            style={{ scaleX: progressX }}
            aria-hidden="true"
          />
        )}
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fs-drawer-backdrop"
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={() => setMenuOpen(false)}
          >
            <motion.aside
              id="prepwise-drawer"
              className="fs-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="fs-drawer__top">
                <Brand />
                <button
                  type="button"
                  className="fs-drawer__close"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X size={18} strokeWidth={1.7} aria-hidden="true" />
                </button>
              </div>

              <nav className="fs-drawer__nav" aria-label="Full navigation">
                {DRAWER_LINKS.map((item, idx) => {
                  const active = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={active ? "is-active" : undefined}
                      onClick={() => setMenuOpen(false)}
                    >
                      <span>{String(idx + 1).padStart(2, "0")}</span>
                      <strong>{item.label}</strong>
                      <ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" />
                    </Link>
                  );
                })}
              </nav>

              <div className="fs-drawer__actions">
                <SplitButton to="/register" onClick={() => setMenuOpen(false)}>
                  Create your plan
                </SplitButton>
                <Link
                  className="fs-drawer__signin"
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                >
                  Sign in to existing account
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
