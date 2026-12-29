// Chinese-user pages: pinyin index and 汉字部首表201部首.
// Pinyin from data/unihan.tsv kMandarin (col 12).
// 201 radicals from kanji-tables cn/汉字部首表_*.txt (GF 0011-2009);
// char -> radical via @marmooo/kanji UnicodeRadical (Kangxi 214),
// converted with the mapping below (simplified forms and merges).
import { UnicodeRadical } from "@marmooo/kanji";

const tablesDir = Deno.env.get("KANJI_TABLES") ?? "kanji-tables";

function page(title, body, heading = true, script = "") {
  return `<!DOCTYPE html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} - こども漢字辞書</title>
<link class="drop-inline-css" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" crossorigin="anonymous">
<link rel="icon" type="image/svg+xml" href="/kanji-dict/favicon/favicon.svg">
<style>
html[data-bs-theme="dark"] .favicon { filter: invert(1) hue-rotate(180deg); }
#list { line-height:1.8; }
</style>
<script>
(function() {
  const saved = localStorage.getItem("darkMode");
  const prefersDark = globalThis.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.setAttribute("data-bs-theme", saved || (prefersDark ? "dark" : "light"));
})();
</script>
</head>
<body data-glyph-base="/kanji-dict/glyph">
<header>
<nav class="navbar navbar-expand">
<div class="container flex-wrap">
<a class="navbar-brand" href="/kanji-dict/">
<img class="favicon" alt="" src="/kanji-dict/favicon/favicon.svg" width="32" height="32">
こども漢字辞書
</a>
<div class="navbar-nav">
<button title="ダークモード切替" id="toggleDarkMode" class="fs-4 btn p-0" type="button">🌓</button>
</div>
</div>
</nav>
</header>
<main class="container py-3">
${heading ? `<h1>${title}</h1>` : ""}
${body}
</main>
<footer class="pt-4 alert text-center">
<div>
<a class="px-1" href="/">Home</a>
<a class="px-1" href="/terms/">Terms</a>
<a class="px-1" href="https://github.com/marmooo/kanji-dict">Contact</a>
</div>
<div class="text-muted">&copy; <a href="https://github.com/marmooo">marmooo</a>
/ <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
</div>
</footer>
<script>
document.getElementById("toggleDarkMode").onclick = () => {
  const html = document.documentElement;
  const theme = html.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
  html.setAttribute("data-bs-theme", theme);
  localStorage.setItem("darkMode", theme);
};
</script>
${script}
</body>
</html>
`;
}

const basic = new Set();
try {
  const text = Deno.readTextFileSync(
    `${tablesDir}/cn/识字写字教学基本字表.txt`,
  );
  for (const line of text.split("\n")) {
    const kanji = line.trim().split("（")[0];
    if (kanji && !kanji.startsWith("#")) basic.add(kanji);
  }
} catch { /* kanji-tables absent: no marking */ }

// Three tiers like Japanese 教育漢字/常用漢字/JIS第4水準:
// 基本字表300 blue, 一级 light yellow, 二级・三级 green subtle,
// outside plain. Legend is badges, not prose.
const legend =
  `<span class="badge bg-primary-subtle text-body">识字写字教学基本字表</span> ` +
  `<span class="badge bg-warning-subtle text-body">通用规范汉字表一级</span> ` +
  `<span class="badge bg-success-subtle text-body">通用规范汉字表二级・三级</span>`;

function bgClass(kanji) {
  if (basic.has(kanji)) return " bg-primary-subtle rounded";
  if (common.has(kanji)) return " bg-warning-subtle rounded";
  if (general.has(kanji)) return " bg-success-subtle rounded";
  return "";
}

function charLink(kanji) {
  const bg = bgClass(kanji);
  return `<a class="px-1 text-decoration-none${bg}" href="/kanji-dict/glyph/?q=${
    encodeURIComponent(kanji)
  }">${kanji}</a>`;
}

// 通用规范汉字表一级 (3500 common chars) get a light yellow
// background; chars outside it stay plain (color the inside,
// which is the minority).
const common = new Set();
try {
  const text = Deno.readTextFileSync(
    `${tablesDir}/cn/通用规范汉字表_一级字.txt`,
  );
  for (const line of text.split("\n")) {
    const kanji = line.split("\t")[0].trim();
    if (kanji && !kanji.startsWith("#")) common.add(kanji);
  }
} catch { /* kanji-tables absent: no marking */ }

// 通用规范汉字表二级3000・三级1605: third tier, green subtle.
const general = new Set();
for (const level of ["二级", "三级"]) {
  try {
    const text = Deno.readTextFileSync(
      `${tablesDir}/cn/通用规范汉字表_${level}字.txt`,
    );
    for (const line of text.split("\n")) {
      const kanji = line.split("\t")[0].trim();
      if (kanji && !kanji.startsWith("#")) general.add(kanji);
    }
  } catch { /* kanji-tables absent: no marking */ }
}

// Rare chars (outside 通用规范汉字表) load as SVG from
// /kanji-dict/glyph via glyph-loader (src/font-svg.js).
function isRare(kanji) {
  return !basic.has(kanji) && !common.has(kanji) && !general.has(kanji);
}
const webfontNote = `<div class="alert alert-info">\n` +
  `以下の内容は通常文字化けする漢字が多数含まれますが、` +
  `SVGで代替表示しているため文字化けは発生しません。\n</div>`;

function pinyinLink(kanji, reading) {
  const ruby = `<ruby>${kanji}<rt>${reading}</rt></ruby>`;
  const bg = bgClass(kanji);
  return `<a class="px-1 text-decoration-none${bg}" href="/kanji-dict/glyph/?q=${
    encodeURIComponent(kanji)
  }">${ruby}</a>`;
}

// --- pinyin ---
const toneMap = {
  "ā": "a",
  "á": "a",
  "ǎ": "a",
  "à": "a",
  "ē": "e",
  "é": "e",
  "ě": "e",
  "è": "e",
  "ī": "i",
  "í": "i",
  "ǐ": "i",
  "ì": "i",
  "ō": "o",
  "ó": "o",
  "ǒ": "o",
  "ò": "o",
  "ū": "u",
  "ú": "u",
  "ǔ": "u",
  "ù": "u",
  "ǖ": "ü",
  "ǘ": "ü",
  "ǚ": "ü",
  "ǜ": "ü",
};
function stripTone(s) {
  return [...s].map((c) => toneMap[c] ?? c).join("");
}

const syllables = new Map();
for (const line of Deno.readTextFileSync("data/unihan.tsv").split("\n")) {
  const cols = line.split("\t");
  const kanji = cols[0];
  const mandarin = cols[12];
  if (!kanji || !mandarin) continue;
  for (const reading of mandarin.split(" ")) {
    const syllable = stripTone(reading.toLowerCase());
    if (!/^[a-zü]+$/.test(syllable)) continue;
    if (!syllables.has(syllable)) syllables.set(syllable, []);
    syllables.get(syllable).push([kanji, reading.toLowerCase()]);
  }
}
const initials = new Map();
for (const syllable of syllables.keys()) {
  const initial = syllable[0];
  if (!initials.has(initial)) initials.set(initial, []);
  initials.get(initial).push(syllable);
}
try {
  Deno.removeSync("src/拼音", { recursive: true });
} catch { /* first run */ }
const sections = [];
for (const [initial, list] of [...initials].sort()) {
  list.sort();
  sections.push(
    `<a class="px-1 text-nowrap" href="/kanji-dict/拼音/${initial}/">${initial}</a>`,
  );
  const dir = `src/拼音/${initial}`;
  Deno.mkdirSync(`${dir}/fonts`, { recursive: true });
  const details = list.map((syllable, index) => {
    const seen = new Set();
    const entries = syllables.get(syllable).filter(([kanji, reading]) => {
      const key = `${kanji} ${reading}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).sort((a, b) =>
      a[1].localeCompare(b[1]) ||
      a[0].codePointAt(0) - b[0].codePointAt(0)
    );
    const tones = [...new Set(entries.map(([, reading]) => reading))];
    const commonCount = entries.filter(([kanji]) => common.has(kanji)).length;
    const note = commonCount ? `・一级${commonCount}字` : "";
    return `<details data-syllable="${syllable}"${
      index === 0 ? " open" : ""
    }>\n<summary class="fs-2">${syllable} (${entries.length})</summary>\n<p class="text-body-secondary">${
      tones.join(" / ")
    }${note}</p>\n<div class="fs-1 notranslate pb-3">${
      entries.map(([kanji, reading]) => pinyinLink(kanji, reading)).join("")
    }</div>\n</details>`;
  }).join("\n");
  const chars = new Set();
  const commonChars = new Set();
  for (const syllable of list) {
    for (const [kanji] of syllables.get(syllable)) {
      chars.add(kanji);
      if (common.has(kanji)) commonChars.add(kanji);
    }
  }
  const navItems = [...initials].sort().map(([i]) =>
    i === initial
      ? `<span class="fw-bold">${i}</span>`
      : `<a href="/kanji-dict/拼音/${i}/">${i}</a>`
  );
  const intro = `<div class="row">\n` +
    `<div class="col-md pb-3">\n` +
    `<h1>拼音索引「${initial}」</h1>\n` +
    `<p>拼音が「${initial}」から始まる漢字の一覧です。` +
    `通用规范汉字表一级には ${commonChars.size}字、` +
    `Unicode全漢字には ${chars.size}字あります。</p>\n` +
    `<p>声調の違う読み（āi / ái / ǎi / ài など）は` +
    `同じ音節にまとめて表示します。このページは Unicode 17.0 に準拠しています。</p>\n<p>${legend}</p>\n` +
    `</div>\n` +
    `<div class="col-md pb-3">\n` +
    `<div class="alert alert-light">\n<h3>拼音一覧</h3>\n` +
    `<div class="fs-4 notranslate">${navItems.join(" ")}</div>\n` +
    `</div>\n</div>\n</div>`;
  Deno.writeTextFileSync(
    `${dir}/index.html`,
    page(
      `拼音索引「${initial}」`,
      `${intro}\n${webfontNote}\n<div id="list">\n${details}\n</div>`,
      false,
      `<script type="module" src="/kanji-dict/pinyin.js"></script>`,
    ),
  );
}
Deno.mkdirSync("src/拼音", { recursive: true });
Deno.writeTextFileSync(
  "src/拼音/index.html",
  page("拼音", `<div class="fs-4">${sections.join("\n")}</div>`),
);
console.log(`pinyin: ${syllables.size} syllables`);

// Top page: 拼音 shows only a-z initial links to initial pages.
const topPinyin = [
  "<!--拼音-->",
  '<div class="pb-2">',
  '<span class="px-1">拼音</span>',
  ...[...initials].sort().map(([initial]) =>
    `<a class="px-1 text-nowrap" href="/kanji-dict/拼音/${initial}/">${initial}</a>`
  ),
  "</div>",
  "<!--/拼音-->",
].join("\n").replace(/\n/g, "\n              ");
const topPath = "src/index.html";
const top = Deno.readTextFileSync(topPath);
const marked = /<!--拼音-->[\s\S]*?<!--\/拼音-->/;
const legacy =
  /<div class="pb-2">\s*<span class="px-1">拼音<\/span>[\s\S]*?<\/div>/;
if (!marked.test(top) && !legacy.test(top)) {
  throw new Error("拼音 block not found in src/index.html");
}
Deno.writeTextFileSync(
  topPath,
  top.replace(marked.test(top) ? marked : legacy, topPinyin),
);

// --- 汉字部首表201部首 ---
const kangxi = Array.from(
  "一丨丶丿乙亅二亠人儿入八冂冖冫几凵刀力勹匕匚匸十卜卩厂厶又口囗土士夂夊夕大女子宀寸小尢尸屮山巛工己巾干幺广廴廾弋弓彐彡彳心戈戶手支攴文斗斤方无日曰月木欠止歹殳毋比毛氏气水火爪父爻爿片牙牛犬玄玉瓜瓦甘生用田疋疒癶白皮皿目矛矢石示禸禾穴立竹米糸缶网羊羽老而耒耳聿肉臣自至臼舌舛舟艮色艸虍虫血行衣襾見角言谷豆豕豸貝赤走足身車辛辰辵邑酉釆里金長門阜隶隹雨靑非面革韋韭音頁風飛食首香馬骨高髟鬥鬯鬲鬼魚鳥鹵鹿麥麻黃黍黑黹黽鼎鼓鼠鼻齊齒龍龜龠",
);
// Kangxi radical -> 201 radical (simplified form or merged target).
const to201 = {
  "乙": "乛",
  "亅": "丨",
  "二": "一",
  "入": "人",
  "匸": "匚",
  "士": "土",
  "夊": "夂",
  "幺": "么",
  "戶": "户",
  "曰": "日",
  "爻": "乛",
  "爿": "丬",
  "玄": "亠",
  "玉": "王",
  "用": "丿",
  "禸": "丿",
  "网": "罒",
  "舛": "夕",
  "艸": "艹",
  "行": "彳",
  "襾": "覀",
  "見": "见",
  "貝": "贝",
  "車": "车",
  "辵": "辶",
  "長": "长",
  "門": "门",
  "靑": "青",
  "韋": "韦",
  "頁": "页",
  "風": "风",
  "飛": "飞",
  "馬": "马",
  "鬯": "凵",
  "魚": "鱼",
  "鳥": "鸟",
  "鹵": "卤",
  "麥": "麦",
  "黃": "黄",
  "黹": "黾",
  "黽": "黾",
  "齊": "齐",
  "齒": "齿",
  "龍": "龙",
  "龜": "龟",
};
const radicals201 = [];
for (let strokes = 1; strokes <= 17; strokes++) {
  const path = `${tablesDir}/cn/汉字部首表_${strokes}画.txt`;
  let text;
  try {
    text = Deno.readTextFileSync(path);
  } catch {
    continue;
  }
  for (const line of text.split("\n")) {
    const radical = line.trim();
    if (radical && !radical.startsWith("#")) {
      radicals201.push({ radical, strokes });
    }
  }
}
const byRadical = new Map(radicals201.map(({ radical }) => [radical, []]));
UnicodeRadical.forEach((list, i) => {
  const target = to201[kangxi[i]] ?? kangxi[i];
  const bucket = byRadical.get(target);
  if (bucket) bucket.push(...list);
});
try {
  Deno.removeSync("src/部首201", { recursive: true });
} catch { /* first run */ }
const radicalNav = (current) =>
  radicals201.map(({ radical }) =>
    radical === current
      ? `<span class="px-1 fw-bold">${radical}</span>`
      : `<a class="px-1" href="/kanji-dict/部首201/${radical}/">${radical}</a>`
  ).join("");
for (const { radical, strokes } of radicals201) {
  const chars = [...new Set(byRadical.get(radical))]
    .sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
  const tiers = [
    ["识字写字教学基本字表", chars.filter((c) => basic.has(c))],
    ["通用规范汉字表一级", chars.filter((c) => !basic.has(c) && common.has(c))],
    [
      "通用规范汉字表二级・三级",
      chars.filter((c) => !basic.has(c) && !common.has(c) && general.has(c)),
    ],
  ];
  const others = chars.filter(isRare);
  const commonCount = chars.filter((c) => common.has(c)).length;
  const generalCount = chars.filter((c) =>
    basic.has(c) || common.has(c) || general.has(c)
  ).length;
  const dir = `src/部首201/${radical}`;
  Deno.mkdirSync(dir, { recursive: true });
  let panel = "";
  for (const [name, list] of tiers) {
    if (list.length === 0) continue;
    panel += `<h4>${name}</h4>\n<div class="fs-1 notranslate pb-3">${
      list.map(charLink).join("")
    }</div>\n`;
  }
  if (others.length > 0) {
    const open = others.length < 500 ? " open" : "";
    panel += `<details id="unicodeDetails"${open}>\n` +
      `<summary class="h4">その他</summary>\n${webfontNote}\n` +
      `<div id="unicodeList" class="fs-1 notranslate">${
        others.map(charLink).join("")
      }</div>\n</details>\n`;
  }
  const body = `<div class="row">\n<div class="col-md pb-3">\n` +
    `<h1>${radical}部</h1>\n` +
    `<p>汉字部首表201部首「${radical}部」に属する漢字の一覧です。` +
    `通用规范汉字表一级には ${commonCount}字、` +
    `通用规范汉字表には ${generalCount}字、` +
    `Unicode全漢字には ${chars.length}字あります。</p>\n` +
    `<p>中国の国家標準 GF 0011-2009「汉字部首表」では、` +
    `漢字を主部首201と附形部首100に分けています。` +
    `康熙字典214部首を簡体字化・統合したもので、` +
    `${radical}部は${strokes}画の部首です。` +
    `字の部首への振り分けは康熙字典214部首からの変換によります。</p>\n` +
    `<p>このページは Unicode 17.0 に準拠しています。</p>\n` +
    `<p>${legend}</p>\n</div>\n` +
    `<div class="col-md pb-3">\n<div class="alert alert-light">\n` +
    `<h3>部首一覧</h3>\n<div class="notranslate">${
      radicalNav(radical)
    }</div>\n` +
    `</div>\n</div>\n</div>\n` +
    `<h3>例字</h3>\n<div id="list">\n${panel}</div>`;
  Deno.writeTextFileSync(
    `${dir}/index.html`,
    page(
      `${radical}部`,
      body,
      false,
      `<script type="module" src="/kanji-dict/radical.js"></script>`,
    ),
  );
}
const indexLinks = radicals201.map(({ radical }) =>
  `<a class="px-1" href="/kanji-dict/部首201/${radical}/">${radical}</a>`
).join("");
Deno.mkdirSync("src/部首201", { recursive: true });
Deno.writeTextFileSync(
  "src/部首201/index.html",
  page(
    "汉字部首表201部首",
    `<div class="alert alert-light">\n<h3>部首一覧</h3>\n` +
      `<div class="fs-3 notranslate">${indexLinks}</div>\n</div>`,
  ),
);
console.log(`bushou201: ${radicals201.length} radicals`);
