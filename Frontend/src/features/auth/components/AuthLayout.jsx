import { useEffect } from "react";
import { Link, useLocation, useOutlet } from "react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import Brand from "../../../components/Brand";
import ThemeToggle from "../../../components/ThemeToggle";
import authStudioPhoto from "../../../assets/images/auth-interview-prep.webp";
import "../style/auth.scss";

/**
 * Persistent nested layout route for /login and /register.
 * Uses useOutlet() keyed by pathname so AnimatePresence genuinely holds the
 * outgoing form during a directional blur-slide crossfade while layout motion
 * smoothly interpolates height between Sign in (2 fields) and Create account (3 fields).
 */
export default function AuthLayout() {
  const location = useLocation();
  const outlet = useOutlet();
  const reduceMotion = useReducedMotion();
  const isLogin = location.pathname === "/login";
  const direction = isLogin ? -1 : 1;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const panelVariants = reduceMotion
    ? {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.14 } },
      exit: { opacity: 0, transition: { duration: 0.1 } },
    }
    : {
      initial: (dir) => ({
        opacity: 0,
        x: dir * 28,
        scale: 0.99,
      }),
      animate: {
        opacity: 1,
        x: 0,
        scale: 1,
        transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
      },
      exit: (dir) => ({
        opacity: 0,
        x: dir * -22,
        scale: 0.99,
        transition: { duration: 0.22, ease: [0.4, 0, 1, 1] },
      }),
    };

  return (
    <div className="auth-shell">
      <div className="auth-split">
        {/* Persistent Left Dusk Studio Photography Panel */}
        <aside className="auth-showcase" aria-label="About Prepwise">
          <img
            className="auth-showcase__photo"
            src={authStudioPhoto}
            alt=""
            width="864"
            height="1152"
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            aria-hidden="true"
          />
          <div className="auth-showcase__scrim" aria-hidden="true" />
          <div className="auth-showcase__grid" aria-hidden="true" />

          <div className="auth-showcase__inner">
            <header className="auth-showcase__top">
              <Brand tone="light" />
              <span className="auth-pill">PrepWise Studio</span>
            </header>

            <div className="auth-story">
              <span className="auth-story__eyebrow">Role-targeted preparation</span>
              <h1>
                Walk in <span>quietly</span>
                <br />
                prepared.
              </h1>
              <p>
                Turn any resume and target job description into a calm,
                structured preparation plan before your next interview.
              </p>

              <div className="auth-preview" aria-hidden="true">
                <div className="auth-preview__rail">
                  <span>prepwise / strategy-report</span>
                  <em>SAMPLE</em>
                </div>
                <div className="auth-preview__body">
                  <div className="auth-preview__ring">
                    <svg viewBox="0 0 64 64">
                      <circle className="track" cx="32" cy="32" r="26" />
                      <circle className="fill" cx="32" cy="32" r="26" />
                    </svg>
                    <span>88%</span>
                  </div>
                  <div className="auth-preview__meta">
                    <small>Match readiness</small>
                    <strong>Senior Full-Stack Engineer</strong>
                    <span>Tailored questions · Skill gaps · 7-day roadmap</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="auth-showcase__footer">
              <span>PDF &amp; DOCX</span>
              <i aria-hidden="true" />
              <span>STAR Coaching</span>
              <i aria-hidden="true" />
              <span>ATS PDF Export</span>
            </div>
          </div>
        </aside>

        {/* Right Full-Viewport Architectural Atelier */}
        <main className="auth-panel">
          <div className="auth-panel__bg-grid" aria-hidden="true" />

          <div className="auth-panel__topbar">
            <Link className="auth-back" to="/">
              <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
              <span>Back to PrepWise</span>
            </Link>
            <div className="auth-panel__topbar-right">
              <div className="auth-panel__mobile-brand">
                <Brand />
              </div>
              <ThemeToggle />
            </div>
          </div>

          <section className="auth-atelier">
            <div className="auth-atelier__frame">
              <nav className="auth-tabs" aria-label="Authentication mode">
                <Link
                  to="/login"
                  className={isLogin ? "is-active" : undefined}
                  aria-current={isLogin ? "page" : undefined}
                >
                  {isLogin && (
                    <motion.span
                      className="auth-tabs__bg"
                      layoutId="authActiveBg"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="auth-tabs__idx">01</span>
                  <span className="auth-tabs__label">Sign in</span>
                  {isLogin && (
                    <motion.i
                      className="auth-tabs__indicator"
                      layoutId="authActiveTab"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                    />
                  )}
                </Link>
                <Link
                  to="/register"
                  className={!isLogin ? "is-active" : undefined}
                  aria-current={!isLogin ? "page" : undefined}
                >
                  {!isLogin && (
                    <motion.span
                      className="auth-tabs__bg"
                      layoutId="authActiveBg"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="auth-tabs__idx">02</span>
                  <span className="auth-tabs__label">Create account</span>
                  {!isLogin && (
                    <motion.i
                      className="auth-tabs__indicator"
                      layoutId="authActiveTab"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                    />
                  )}
                </Link>
              </nav>

              <motion.div
                className="auth-stage"
                layout={!reduceMotion}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              >
                <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                  <motion.div
                    key={location.pathname}
                    custom={direction}
                    variants={panelVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="auth-stage__pane"
                  >
                    {outlet}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>
          </section>

          <p className="auth-panel__note">
            <ShieldCheck size={14} strokeWidth={1.7} aria-hidden="true" />
            <span>Session cookies stay secured on your account. Review generated suggestions before sharing.</span>
          </p>
        </main>
      </div>
    </div>
  );
}
