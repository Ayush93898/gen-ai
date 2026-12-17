import { lazy, Suspense, useEffect, useRef } from "react";
import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";
import { usePageReveal } from "../../../utils/motion";

const NeuralField = lazy(() => import("../../../components/NeuralField"));

export default function AuthLayout({ eyebrow, title, description, children }) {
  const pageRef = useRef(null);
  usePageReveal(pageRef, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  return (
    <div ref={pageRef} className="auth-shell page-enter">
      <div className="auth-split">
        <aside className="auth-showcase" aria-label="About Prepwise">
          <Suspense fallback={null}>
            <NeuralField />
          </Suspense>
          <div className="auth-showcase__grid" aria-hidden="true" />

          <div className="auth-showcase__inner">
            <header className="auth-showcase__top">
              <Brand />
              <span className="auth-pill">AI Interview Intelligence</span>
            </header>

            <div className="auth-story" data-animate="reveal">
              <span className="eyebrow">
                <span className="eyebrow__dot" /> Role-targeted preparation
              </span>
              <h1>
                Walk into every interview <span>unfairly prepared.</span>
              </h1>
              <p>
                Upload your resume, paste the role brief, and let PrepWise map your match score, skill gaps, and custom practice roadmap.
              </p>

              <div className="auth-preview" aria-hidden="true">
                <div className="auth-preview__header">
                  <span className="auth-preview__dots"><i /><i /><i /></span>
                  <span className="auth-preview__path">prepwise.ai / strategy-report</span>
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
                    <strong>Senior Full-Stack Engineer</strong>
                    <span>12 tailored questions · 4 skill focus areas · 5-day roadmap</span>
                    <div className="auth-preview__tags">
                      <span>System Design</span>
                      <span>TypeScript</span>
                      <span>STAR Coaching</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="auth-showcase__footer">
              <span>PDF &amp; DOCX parsing</span>
              <i aria-hidden="true" />
              <span>AI Mock Interviews</span>
              <i aria-hidden="true" />
              <span>ATS Resume Export</span>
            </div>
          </div>
        </aside>

        <main className="auth-panel">
          <div className="auth-panel__mobile-brand">
            <Brand />
          </div>
          <section className="auth-card" data-animate="reveal">
            <div className="auth-card__heading">
              <span className="auth-card__eyebrow">{eyebrow}</span>
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
            {children}
          </section>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
