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
    <div ref={pageRef} className="auth-page page-enter">
      <header className="auth-topbar">
        <Brand />
        <span className="auth-topbar__note">Your next chapter starts here</span>
      </header>
      <main className="auth-main" style={{ position: "relative" }}>
        <Suspense fallback={null}>
          <NeuralField />
        </Suspense>
        <section className="auth-story" data-animate="reveal" style={{ position: "relative", zIndex: 1 }} aria-label="About Prepwise">
          <span className="eyebrow"><span className="eyebrow__dot" /> A little more prepared</span>
          <h1>Make your next interview <span>your best one.</span></h1>
          <p>Turn the job description into a focused plan, thoughtful practice, and a clearer path forward.</p>
          <div className="auth-story__note">
            <span aria-hidden="true">✦</span>
            <p>Personalized preparation, built around the role you actually want.</p>
          </div>
        </section>
        <section className="auth-card" data-animate="reveal" style={{ position: "relative", zIndex: 1 }}>
          <div className="auth-card__heading">
            <span className="auth-card__eyebrow">{eyebrow}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          {children}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
