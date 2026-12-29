// Shared by src/glyph.js and src/ids.js. Loads kanji glyphs as
// inline SVG using the block-index + Range-fetch scheme src/glyph/
// already serves (src/glyph/{block}.svg + .svg.idx).
//
// Requests are batched: loadSVG() calls made in the same task are
// grouped by block file, the block index is fetched once, and
// glyph byte ranges that are contiguous or nearby are merged into
// a single Range request (the whole block file when most of it is
// needed). Parsed glyphs are cached, so repeat requests are free.
// This keeps e.g. the unicode table (16 glyphs per row, many rows
// per scroll) from issuing one request per character.
export const ranges = {
  "ExtA": [0x3400, 0x4DBF],
  "URO1": [0x4E00, 0x62FF],
  "URO2": [0x6300, 0x77FF],
  "URO3": [0x7800, 0x8CFF],
  "URO4": [0x8D00, 0x9FFF],
  "CI": [0xF900, 0xFAD9],
  "Radicals": [0x2E80, 0x2FDF],
  "CJKStrokes": [0x31C0, 0x31EF],
  "IDC": [0x2FF0, 0x2FFF],
  "ExtB1": [0x20000, 0x215FF],
  "ExtB2": [0x21600, 0x230FF],
  "ExtB3": [0x23100, 0x245FF],
  "ExtB4": [0x24600, 0x260FF],
  "ExtB5": [0x26100, 0x275FF],
  "ExtB6": [0x27600, 0x290FF],
  "ExtB7": [0x29100, 0x2A6DF],
  "ExtC": [0x2A700, 0x2B73F],
  "ExtD": [0x2B740, 0x2B81D],
  "ExtE": [0x2B820, 0x2CEAD],
  "ExtF": [0x2CEB0, 0x2EBE0],
  "ExtI": [0x2EBF0, 0x2EE5D],
  "CIS": [0x2F800, 0x2FA1D],
  "ExtG": [0x30000, 0x3134A],
  "ExtH": [0x31350, 0x323AF],
  "ExtJ": [0x323B0, 0x33479],
};

export function getUnicodeNameIndex(code) {
  for (const [name, [start, end]] of Object.entries(ranges)) {
    if (code >= start && code <= end) {
      return [name, code - start];
    }
  }
  return undefined;
}

export const JP_GLYPH_BASE = "/kanji-dict/glyph";
export const CN_GLYPH_BASE = "/kanji-dict/glyph";

const LOCAL_GLYPH_BASE = "/kanji-dict/glyph";

// Merge glyph ranges separated by at most this many bytes into one
// Range request; downloading the gap is cheaper than a request.
const MERGE_GAP_BYTES = 32 * 1024;

const indexCache = new Map(); // key -> Promise<cumulative offsets>
const resolvedBase = new Map(); // key -> base that actually served
const svgCache = new Map(); // key -> svg string | undefined (missing)

async function fetchOk(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
}

export function fetchGlyphIndex(name, baseUrl = JP_GLYPH_BASE) {
  const key = `${baseUrl}/${name}`;
  if (!indexCache.has(key)) {
    const promise = (async () => {
      let response;
      try {
        response = await fetchOk(`${baseUrl}/${name}.svg.idx`);
      } catch (e) {
        // External font repos may not be published yet; fall back
        // to the glyph data still bundled with kanji-dict.
        if (baseUrl === LOCAL_GLYPH_BASE) throw e;
        response = await fetchOk(`${LOCAL_GLYPH_BASE}/${name}.svg.idx`);
        resolvedBase.set(key, LOCAL_GLYPH_BASE);
      }
      const buffer = await response.arrayBuffer();
      const arr = new Uint16Array(buffer);
      let sum = 0;
      return Array.from(arr, (x) => sum += x);
    })();
    // Do not cache failures; a later call may succeed.
    promise.catch(() => indexCache.delete(key));
    indexCache.set(key, promise);
  }
  return indexCache.get(key);
}

async function fetchRange(name, baseUrl, from, to, fileSize) {
  const key = `${baseUrl}/${name}`;
  const base = resolvedBase.get(key) || baseUrl;
  const whole = from === 0 && to >= fileSize - 1;
  const options = whole ? undefined : {
    headers: { "range": `bytes=${from}-${to}` },
  };
  let response;
  try {
    response = await fetchOk(`${base}/${name}.svg`, options);
  } catch (e) {
    if (base === LOCAL_GLYPH_BASE) throw e;
    response = await fetchOk(`${LOCAL_GLYPH_BASE}/${name}.svg`, options);
    resolvedBase.set(key, LOCAL_GLYPH_BASE);
  }
  const buffer = new Uint8Array(await response.arrayBuffer());
  // A server that ignores Range returns the whole file; slice it.
  if (!whole && buffer.length > to - from + 1) {
    return buffer.subarray(from, to + 1);
  }
  return buffer;
}

export async function fetchGlyph(name, index, baseUrl = JP_GLYPH_BASE) {
  const arr = await fetchGlyphIndex(name, baseUrl);
  const from = arr[index];
  const to = arr[index + 1] - 1;
  if (to < from) return undefined;
  const bytes = await fetchRange(name, baseUrl, from, to, arr[arr.length - 1]);
  return new TextDecoder().decode(bytes);
}

export function getSVG(xml) {
  const doc = new DOMParser().parseFromString(xml, "text/xml");
  const glyph = doc.querySelector("glyph");
  if (!glyph) return undefined;
  const d = glyph.getAttribute("d");
  const horizAdvX = glyph.getAttribute("horiz-adv-x");
  const vertAdvY = glyph.getAttribute("vert-adv-y");
  // Keep the svg inline (IDS pages place glyphs side by side with
  // no wrapper); vertical-align aligns it like a glyph instead of
  // sitting on the baseline with a descender gap below.
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor"
  width="1em" height="1em" style="vertical-align:-0.12em"
  viewBox="0 0 ${horizAdvX} ${horizAdvX}">
  <g transform="scale(1, -1) translate(0, -${vertAdvY})"><path d="${d}"></g>
</svg>
`;
}

// --- batched loading -------------------------------------------------

const pending = new Map(); // key -> {code, baseUrl, resolvers}
let flushScheduled = false;

function enqueue(code, baseUrl) {
  const key = `${baseUrl}|${code}`;
  if (svgCache.has(key)) return Promise.resolve(svgCache.get(key));
  let entry = pending.get(key);
  if (!entry) {
    entry = { code, baseUrl, resolvers: [] };
    pending.set(key, entry);
  }
  const promise = new Promise((resolve, reject) => {
    entry.resolvers.push({ resolve, reject });
  });
  if (!flushScheduled) {
    flushScheduled = true;
    // Batch everything requested in this task (e.g. all rows an
    // IntersectionObserver callback or scroll handler processes).
    queueMicrotask(flush);
  }
  return promise;
}

async function flush() {
  flushScheduled = false;
  const entries = [...pending.values()];
  pending.clear();
  const groups = new Map(); // base|block -> entries
  for (const entry of entries) {
    const nameIndex = getUnicodeNameIndex(entry.code);
    if (!nameIndex) {
      svgCache.set(`${entry.baseUrl}|${entry.code}`, undefined);
      entry.resolvers.forEach(({ resolve }) => resolve(undefined));
      continue;
    }
    entry.name = nameIndex[0];
    entry.index = nameIndex[1];
    const key = `${entry.baseUrl}|${entry.name}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  await Promise.all([...groups.values()].map(loadGroup));
}

async function loadGroup(entries) {
  const { name, baseUrl } = entries[0];
  try {
    const arr = await fetchGlyphIndex(name, baseUrl);
    const fileSize = arr[arr.length - 1];
    const spans = [];
    for (const entry of entries) {
      const from = arr[entry.index];
      const to = arr[entry.index + 1] - 1;
      if (to < from) {
        svgCache.set(`${baseUrl}|${entry.code}`, undefined);
        entry.resolvers.forEach(({ resolve }) => resolve(undefined));
      } else {
        spans.push({ entry, from, to });
      }
    }
    spans.sort((a, b) => a.from - b.from);
    // Merge contiguous / nearby ranges.
    const merged = [];
    for (const span of spans) {
      const last = merged[merged.length - 1];
      if (last && span.from - last.to - 1 <= MERGE_GAP_BYTES) {
        last.to = Math.max(last.to, span.to);
        last.spans.push(span);
      } else {
        merged.push({ from: span.from, to: span.to, spans: [span] });
      }
    }
    const mergedBytes = merged.reduce((n, m) => n + m.to - m.from + 1, 0);
    if (merged.length > 1 && mergedBytes >= fileSize * 0.9) {
      // Most of the block is needed: one whole-file request.
      merged.splice(0, merged.length, {
        from: 0,
        to: fileSize - 1,
        spans,
      });
    }
    const decoder = new TextDecoder();
    await Promise.all(merged.map(async (range) => {
      const bytes = await fetchRange(
        name,
        baseUrl,
        range.from,
        range.to,
        fileSize,
      );
      for (const span of range.spans) {
        const xml = decoder.decode(
          bytes.subarray(span.from - range.from, span.to - range.from + 1),
        );
        const svg = getSVG(xml);
        svgCache.set(`${baseUrl}|${span.entry.code}`, svg);
        span.entry.resolvers.forEach(({ resolve }) => resolve(svg));
      }
    }));
  } catch (e) {
    for (const entry of entries) {
      entry.resolvers.forEach(({ reject }) => reject(e));
    }
  }
}

export function loadSVG(code, baseUrl = JP_GLYPH_BASE) {
  return enqueue(code, baseUrl);
}

// Load many glyphs at once; returns a Map of code -> svg string
// (undefined for missing glyphs). Requests are batched as above.
export async function loadSVGs(codes, baseUrl = JP_GLYPH_BASE) {
  const unique = [...new Set(codes)];
  const svgs = await Promise.all(unique.map((code) => enqueue(code, baseUrl)));
  return new Map(unique.map((code, i) => [code, svgs[i]]));
}

export async function loadGlyph(code, baseUrl = JP_GLYPH_BASE) {
  const svg = await loadSVG(code, baseUrl);
  if (svg) {
    return svg;
  } else {
    // Not in any Jigmo-backed block above — most likely an ordinary
    // character (ASCII, kana, general punctuation, ...) that every
    // browser already renders fine on its own, so fall back to
    // plain text instead of a "missing glyph" placeholder.
    return `<span>${String.fromCodePoint(code)}</span>`;
  }
}
