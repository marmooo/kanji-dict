// Replace rare kanji (outside URO, prone to mojibake) with inline
// SVG glyphs loaded via glyph-loader from web-jp-fonts /
// web-cn-fonts (svg + .svg.idx, Range fetch). Replaces the former
// per-page woff2 subset caches.
import { CN_GLYPH_BASE, JP_GLYPH_BASE, loadSVGs } from "./glyph-loader.js";

export { CN_GLYPH_BASE, JP_GLYPH_BASE };

function isRare(code) {
  return (code >= 0x3400 && code < 0x4E00) || code > 0x9FFF ||
    (code >= 0x2E80 && code <= 0x31EF);
}

export async function replaceRareChars(container, baseUrl = JP_GLYPH_BASE) {
  if (!container || container.dataset.glyphSvg) return;
  container.dataset.glyphSvg = "1";
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const jobs = [];
  for (const node of nodes) {
    const chars = Array.from(node.textContent);
    if (!chars.some((c) => isRare(c.codePointAt(0)))) continue;
    const frag = document.createDocumentFragment();
    for (const c of chars) {
      if (isRare(c.codePointAt(0))) {
        const span = document.createElement("span");
        // Reserve exactly one fullwidth advance so the layout does
        // not shift when the SVG arrives (e.g. ruby base on 音訓
        // pages), and align like a glyph: descent below baseline.
        span.style.cssText =
          "display:inline-block;width:1em;height:1em;line-height:1;" +
          "vertical-align:-0.12em";
        span.textContent = c;
        span.title = c;
        frag.append(span);
        jobs.push([span, c.codePointAt(0)]);
      } else {
        frag.append(document.createTextNode(c));
      }
    }
    node.replaceWith(frag);
  }
  // One batched load for the whole container: glyph-loader groups
  // by block file and merges byte ranges, so a unicode-table row
  // (or several rows processed in the same task) costs a request
  // or two instead of one per character.
  try {
    const svgs = await loadSVGs(jobs.map(([, code]) => code), baseUrl);
    for (const [span, code] of jobs) {
      const svg = svgs.get(code);
      if (svg) span.innerHTML = svg;
    }
  } catch { /* keep text fallback */ }
}
