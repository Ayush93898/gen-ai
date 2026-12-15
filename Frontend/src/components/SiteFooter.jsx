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
  return (
    <footer className="site-footer">
      <div className="site-footer__main">
        <div className="site-footer__brand">
          <Brand />
          <p>Prepare smarter. Interview better. Build your future.</p>
        </div>
        {groups.map((group) => (
          <div className="site-footer__group" key={group.title}>
            <h2>{group.title}</h2>
            {group.links.map((link) => (
              <Link key={link.to + link.label} to={link.to}>{link.label}</Link>
            ))}
          </div>
        ))}
      </div>
      <div className="site-footer__bottom">
        <span>© {new Date().getFullYear()} Prepwise. Built for your next opportunity.</span>
        <div>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
