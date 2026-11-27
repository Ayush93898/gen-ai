import { Link } from "react-router";

export default function Brand({ compact = false }) {
  return (
    <Link className={`brand${compact ? " brand--compact" : ""}`} to="/" aria-label="Prepwise home">
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M16 3.5 19.2 12.8 28.5 16l-9.3 3.2L16 28.5l-3.2-9.3L3.5 16l9.3-3.2L16 3.5Z" fill="currentColor" />
          <circle cx="24.8" cy="7.2" r="2.2" fill="currentColor" opacity=".58" />
        </svg>
      </span>
      {!compact && <span className="brand__name">prepwise<span>.</span></span>}
    </Link>
  );
}
