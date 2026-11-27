import { useEffect, useState } from "react";
import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";

const loadingMessages = [
  "Reading the role and the profile you shared",
  "Shaping questions around the skills that matter",
  "Putting your preparation roadmap together",
];

export default function LoadingExperience() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMessageIndex((index) => (index + 1) % loadingMessages.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="loading-page page-enter" role="status" aria-live="polite">
      <header className="loading-page__header"><Brand /></header>
      <main className="loading-content">
        <div className="loading-orbit" aria-hidden="true">
          <span className="loading-orbit__ring loading-orbit__ring--outer" />
          <span className="loading-orbit__ring loading-orbit__ring--inner" />
          <span className="loading-orbit__core">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M16 3.5 19.2 12.8 28.5 16l-9.3 3.2L16 28.5l-3.2-9.3L3.5 16l9.3-3.2L16 3.5Z" fill="currentColor" />
            </svg>
          </span>
          <span className="loading-orbit__spark loading-orbit__spark--one" />
          <span className="loading-orbit__spark loading-orbit__spark--two" />
        </div>
        <span className="loading-content__eyebrow">Your personalized plan</span>
        <h1>Good preparation<br />starts with <span>the details.</span></h1>
        <p className="loading-content__message" key={messageIndex}>{loadingMessages[messageIndex]}<span className="loading-ellipsis" aria-hidden="true">...</span></p>
        <p className="loading-content__note">Your request is processing. You can stay on this page while we prepare your results.</p>
        <div className="loading-indicator" aria-hidden="true"><span /><span /><span /></div>
      </main>
      <SiteFooter />
    </div>
  );
}
