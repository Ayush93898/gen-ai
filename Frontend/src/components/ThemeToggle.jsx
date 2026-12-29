import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import "./themeToggle.scss";

export default function ThemeToggle({ tone = "auto" }) {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      className={`theme-toggle${tone === "light" ? " theme-toggle--light" : ""}`}
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Switch to dark mode" : "Switch to light mode"}
    >
      {isLight ? (
        <Moon size={14} strokeWidth={1.8} aria-hidden="true" />
      ) : (
        <Sun size={14} strokeWidth={1.8} aria-hidden="true" />
      )}
    </button>
  );
}
