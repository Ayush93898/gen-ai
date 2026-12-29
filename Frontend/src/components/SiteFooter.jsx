import { ArrowUp } from "lucide-react";
import { Link } from "react-router";
import Brand from "./Brand";
import footerWorkspace from "../assets/images/footer-workspace.webp";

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

/**
 * Custom Swiss-constructivist display logotype (•PREPWISE).
 * Optically balanced heavy stems, open architectural counters letting the
 * blue-hour studio skyline breathe through, brushed-brass orbital dot,
 * champagne-parchment metallic gradient, and subtle hover sheen sweep.
 */
function PrepWiseMonument() {
  const glyphs = (
    <>
      {/* P1 — open sky counter, crisp stem */}
      <path
        fillRule="evenodd"
        d="M108 16 H230 V92 H142 V134 H108 Z M142 42 V66 H196 V42 Z"
      />
      {/* R — balanced counter + restrained forward diagonal leg */}
      <path
        fillRule="evenodd"
        d="M242 26 H366 V96 H276 V134 H242 Z M276 50 V72 H332 V50 Z"
      />
      <polygon points="296,94 334,94 374,146 334,146" />
      {/* E1 — uniform 24/25px bars, generous 20px sky slits */}
      <path d="M386 20 H496 V45 H420 V65 H484 V89 H420 V109 H496 V134 H386 Z" />
      {/* P2 — subtle rhythmic counterpoint drop */}
      <path
        fillRule="evenodd"
        d="M508 30 H630 V104 H542 V146 H508 Z M542 54 V78 H596 V54 Z"
      />
      {/* W — mathematically symmetrical 34/40/32/40/34 crown */}
      <path d="M642 16 H676 V106 H716 V38 H748 V106 H788 V16 H822 V134 H642 Z" />
      {/* I — optically matched slimmed vertical pillar */}
      <rect x="838" y="16" width="36" height="118" />
      {/* S — exact 24/18/24/18/24 architectural rhythm */}
      <path d="M890 26 H1012 V50 H926 V68 H1012 V134 H890 V110 H976 V92 H890 Z" />
      {/* E2 — mirrored closing slab */}
      <path d="M1024 20 H1134 V45 H1058 V65 H1122 V89 H1058 V109 H1134 V134 H1024 Z" />
    </>
  );

  return (
    <svg
      className="site-footer__monument-svg"
      viewBox="0 0 1160 162"
      role="img"
      aria-label="PrepWise"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id="pw-parchment" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFCF6" />
          <stop offset="56%" stopColor="#F4E8D4" />
          <stop offset="100%" stopColor="#DAC6A4" />
        </linearGradient>

        <radialGradient id="pw-brass" cx="34%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FAE1A6" />
          <stop offset="52%" stopColor="#D2942D" />
          <stop offset="100%" stopColor="#8A5610" />
        </radialGradient>

        <linearGradient id="pw-sheen-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="46%" stopColor="#FFF8E8" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.48" />
          <stop offset="54%" stopColor="#FFF8E8" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <clipPath id="pw-glyphs-clip">{glyphs}</clipPath>
      </defs>

      {/* Subtle architectural orbital ring around the brushed-brass emblem dot */}
      <circle className="site-footer__monument-halo" cx="58" cy="108" r="34" />
      <circle className="site-footer__monument-dot" cx="58" cy="108" r="23" fill="url(#pw-brass)" />

      {/* Crisp champagne-parchment geometric letterforms with whisper rim */}
      <g className="site-footer__monument-glyphs" fill="url(#pw-parchment)">
        {glyphs}
      </g>

      {/* Subtle hover-triggered specular sheen gliding across the clipped glyphs */}
      <g clipPath="url(#pw-glyphs-clip)" aria-hidden="true">
        <rect
          className="site-footer__monument-sheen"
          x="-420"
          y="0"
          width="420"
          height="162"
          fill="url(#pw-sheen-grad)"
        />
      </g>
    </svg>
  );
}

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
      </div>

      {/* Compact blue-hour studio footer monument */}
      <div className="site-footer__stage">
        <img
          className="site-footer__photo"
          src={footerWorkspace}
          alt=""
          width="1344"
          height="756"
          loading="eager"
          decoding="async"
          aria-hidden="true"
        />
        <div className="site-footer__scrim" aria-hidden="true" />
        <div className="site-footer__grain" aria-hidden="true" />

        <div className="site-footer__meta-bar">
          <span>
            <i className="site-footer__tick" aria-hidden="true" />
            PrepWise Studio
          </span>
          <span>Interview Intelligence · {new Date().getFullYear()}</span>
          <span>
            Prepare with quiet clarity
            <i className="site-footer__tick" aria-hidden="true" />
          </span>
        </div>

        <div className="site-footer__wordmark">
          <PrepWiseMonument />
        </div>

        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} PrepWise. Built for your next opportunity.</span>
          <button
            type="button"
            className="site-footer__top-btn"
            onClick={scrollToTop}
            aria-label="Back to top"
          >
            Back to top <ArrowUp size={13} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
