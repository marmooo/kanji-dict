import { JP_GLYPH_BASE, replaceRareChars } from "./font-svg.js";

function toggleDarkMode() {
  const html = document.documentElement;
  const newTheme = html.getAttribute("data-bs-theme") === "dark"
    ? "light"
    : "dark";
  html.setAttribute("data-bs-theme", newTheme);
  localStorage.setItem("darkMode", newTheme);
}
document.getElementById("toggleDarkMode").onclick = toggleDarkMode;

for (
  const summary of document.getElementById("list").querySelectorAll("summary")
) {
  const details = summary.parentNode;
  const div = summary.nextElementSibling;
  const run = () => {
    if (details.open) replaceRareChars(div, JP_GLYPH_BASE);
  };
  details.addEventListener("toggle", run);
  run();
}
