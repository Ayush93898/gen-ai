import { Link } from "react-router";

/**
 * Minimal sculptural uppercase editorial wordmark inspired by architectural
 * luxury monographs — clean, recognizable in both cream and espresso themes.
 */
export default function Brand({ compact = false, tone = "auto" }) {
  return (
    <Link
      className={`brand${compact ? " brand--compact" : ""}${tone === "light" ? " brand--light" : ""}`}
      to="/"
      aria-label="Prepwise home"
    >
      {compact ? (
        <span className="brand__monogram" aria-hidden="true">PW</span>
      ) : (
        <span className="brand__wordmark">
          PREP<span className="brand__accent">WISE</span>
        </span>
      )}
    </Link>
  );
}
