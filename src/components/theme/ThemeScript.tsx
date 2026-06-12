import { THEME_STORAGE_KEY } from "@/lib/theme/constants";

/** Prevents flash of wrong theme on first paint */
export function ThemeScript() {
  const script = `
    (function () {
      try {
        var key = "${THEME_STORAGE_KEY}";
        var stored = localStorage.getItem(key) || "system";
        var dark =
          stored === "dark" ||
          (stored === "system" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches);
        document.documentElement.classList.toggle("dark", dark);
        document.documentElement.style.colorScheme = dark ? "dark" : "light";
      } catch (e) {}
    })();
  `;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
