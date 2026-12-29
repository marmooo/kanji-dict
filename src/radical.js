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

const baseUrl = document.body.dataset.glyphBase || JP_GLYPH_BASE;
const unicodeDetails = document.getElementById("unicodeDetails");
const unicodeList = document.getElementById("unicodeList");
if (unicodeList) {
  const run = () => {
    if (!unicodeDetails || unicodeDetails.open) {
      replaceRareChars(unicodeList, baseUrl);
    }
  };
  unicodeDetails?.addEventListener("toggle", run);
  run();
}
