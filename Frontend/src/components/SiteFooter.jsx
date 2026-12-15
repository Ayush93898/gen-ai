import { Link } from "react-router";
import Brand from "./Brand";

const groups = [
  {
    title: "Product",
    links: [
      { label: "Create an interview plan", to: "/" },
      { label: "Sign in", to: "/login" },
      { label: "Create account", to: "/register" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "How it works", to: "/how-it-works" },
      { label: "Interview preparation guide", to: "/guide" },
      { label: "Frequently asked questions", to: "/faq" },
    ],
  },
  {
    title: "Information",
    links: [
      { label: "About", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "Privacy policy", to: "/privacy" },
      { label: "Terms of service", to: "/terms" },
    ],
  },
];

export default function SiteFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <Brand />
            <p>Prepare smarter. Interview better. Build your future.</p>
          </div>

          <div className="site-footer__nav">
            {groups.map((group) => (
              <nav className="site-footer__group" key={group.title} aria-label={group.title}>
                <h2>{group.title}</h2>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.to + link.label}>
                      <Link to={link.to} onClick={scrollToTop}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} PrepWise. Built for your next opportunity.</span>
        </div>
      </div>
    </footer>
  );
}
