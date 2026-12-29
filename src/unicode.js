import { JP_GLYPH_BASE, replaceRareChars } from "./font-svg.js";

function toggleDarkMode() {
  const html = document.documentElement;
  const newTheme = html.getAttribute("data-bs-theme") === "dark"
    ? "light"
    : "dark";
  html.setAttribute("data-bs-theme", newTheme);
  localStorage.setItem("darkMode", newTheme);
}

// The worker only decides the highlight background. SVG replacement
// must not depend on it: tofu detection (comparing against U+FFFF)
// reports "supported" on systems where U+FFFF renders blank while a
// missing kanji renders a .notdef box, so no SVG was ever fetched.
let workerQueue = Promise.resolve();
function checkCharacters(chars) {
  const run = () =>
    new Promise((resolve) => {
      const handle = (e) => {
        worker.removeEventListener("message", handle);
        resolve(e.data);
      };
      worker.addEventListener("message", handle);
      worker.postMessage({ chars });
    });
  workerQueue = workerQueue.then(run, run);
  return workerQueue;
}

function isElementInViewport(node) {
  const { top, bottom } = node.getBoundingClientRect();
  return 0 <= bottom && top <= globalThis.innerHeight;
}

function processRow(tr) {
  if (tr.dataset.glyphRow) return;
  tr.dataset.glyphRow = "1";
  // Rare chars (ExtA/CI/ExtB-J/CIS) always get inline SVG;
  // URO chars are left as text by replaceRareChars.
  replaceRareChars(tr, JP_GLYPH_BASE);
  const tds = tr.children;
  const from = Number(`0x${tds[0].textContent}`);
  const chars = Array(16).fill().map((_, i) => String.fromCodePoint(from + i));
  checkCharacters(chars).then((results) => {
    results.forEach((result, i) => {
      if (!result.supported) {
        tds[i + 1].classList.add("bg-warning-subtle");
      }
    });
  }).catch(() => {/* highlight is optional */});
}

function processViewport() {
  for (const tr of codeTrs) {
    if (!tr.dataset.glyphRow && isElementInViewport(tr)) processRow(tr);
  }
}

const worker = new Worker("/kanji-dict/unicode-worker.js", { type: "module" });
const codeTrs = [...document.querySelectorAll("#table tr")].slice(1);

if ("IntersectionObserver" in globalThis) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        processRow(entry.target);
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: "200px" });
  for (const tr of codeTrs) observer.observe(tr);
}
// The table sits inside <svg><foreignObject>; keep the scroll /
// initial-viewport path as a fallback in case observation of
// foreignObject children does not fire.
processViewport();

document.getElementById("toggleDarkMode").onclick = toggleDarkMode;
let scrollTimeout;
globalThis.addEventListener("scroll", () => {
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(processViewport, 100);
});
