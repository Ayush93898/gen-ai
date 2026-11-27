import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";

export default function AuthLayout({ eyebrow, title, description, children }) {
  return (
    <div className="auth-page page-enter">
      <header className="auth-topbar">
        <Brand />
        <span className="auth-topbar__note">Your next chapter starts here</span>
      </header>
      <main className="auth-main">
        <section className="auth-story" aria-label="About Prepwise">
          <span className="eyebrow"><span className="eyebrow__dot" /> A little more prepared</span>
          <h1>Make your next interview <span>your best one.</span></h1>
          <p>Turn the job description into a focused plan, thoughtful practice, and a clearer path forward.</p>
          <div className="auth-story__note">
            <span aria-hidden="true">✦</span>
            <p>Personalized preparation, built around the role you actually want.</p>
          </div>
        </section>
        <section className="auth-card">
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
