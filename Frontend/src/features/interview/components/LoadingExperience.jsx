import { useEffect, useState } from "react";
import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";
import ThemeToggle from "../../../components/ThemeToggle";

const loadingMessages = [
  "Reading the role and the profile you shared",
  "Shaping questions around the skills that matter",
  "Putting your preparation roadmap together",
];

export default function LoadingExperience() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const timer = window.setInterval(() => {
      setMessageIndex((index) => (index + 1) % loadingMessages.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="loading-page page-enter" role="status" aria-live="polite">
      <header className="loading-page__header">
        <Brand />
        <ThemeToggle />
      </header>
      <main className="loading-content">
        <div className="scan-sheet" aria-hidden="true">
          <div className="scan-sheet__beam" />
          <div className="scan-sheet__lines">
            <span className="scan-sheet__line scan-sheet__line--head" />
            <span className="scan-sheet__line scan-sheet__line--wide" />
            <span className="scan-sheet__line scan-sheet__line--mid" />
            <span className="scan-sheet__line scan-sheet__line--wide" />
            <span className="scan-sheet__line scan-sheet__line--short" />
            <span className="scan-sheet__line scan-sheet__line--wide" />
            <span className="scan-sheet__line scan-sheet__line--mid" />
          </div>
        </div>
        <h1>Good preparation starts with the details.</h1>
        <p className="loading-content__message" key={messageIndex}>
          {loadingMessages[messageIndex]}
          <span className="loading-ellipsis" aria-hidden="true">…</span>
        </p>
        <p className="loading-content__note">
          Your request is processing. Stay on this page while we prepare your results.
        </p>
        <div className="loading-indicator" aria-hidden="true"><span /><span /><span /></div>
      </main>
      <SiteFooter />
    </div>
  );
}
