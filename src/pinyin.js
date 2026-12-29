import { CN_GLYPH_BASE, replaceRareChars } from "./font-svg.js";

for (
  const summary of document.getElementById("list").querySelectorAll("summary")
) {
  const details = summary.parentNode;
  const div = details.querySelector("div");
  const run = () => {
    if (details.open) replaceRareChars(div, CN_GLYPH_BASE);
  };
  details.addEventListener("toggle", run);
  run();
}
