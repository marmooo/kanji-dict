import { TextLineStream } from "@std/streams";
import { Eta } from "eta";
import { Jinmei, JISCode, JKAT, Kanji } from "@marmooo/kanji";

const dirNames = [
  "小1",
  "小2",
  "小3",
  "小4",
  "小5",
  "小6",
  "中2",
  "中3",
  "高校",
  "常用",
  "準1級",
  "1級",
];

function kanaToHira(str) {
  return str.replace(/[ァ-ヶ]/g, function (match) {
    const chr = match.charCodeAt(0) - 0x60;
    return String.fromCharCode(chr);
  });
}

function getKanjiLink(onkun, kanji) {
  const grade = jkat.getGrade(kanji);
  if (0 <= grade && grade <= 9) {
    // Bootstrap subtle backgrounds only (stable in light/dark):
    // 教育漢字 (grade 0-5) blue, other 常用漢字 (grade 6-9)
    // light yellow; blue/yellow stays distinguishable for
    // red-green color vision. JIS第4水準 is green subtle;
    // beyond that stays plain.
    const bg = grade <= 5
      ? " bg-primary-subtle rounded"
      : " bg-warning-subtle rounded";
    const url = `/kanji-dict/${dirNames[grade]}/${kanji}/`;
    return `<a href="${url}" class="px-1${bg}"><ruby>${kanji}<rt>${onkun}</rt></ruby></a>\n`;
  } else if (jisCode.getGrade(kanji) >= 0) {
    // Third tier: JIS第4水準 (常用外) green subtle.
    const url = `/kanji-dict/glyph/?q=${kanji}`;
    return `<a href="${url}" class="px-1 bg-success-subtle rounded"><ruby>${kanji}<rt>${onkun}</rt></ruby></a>\n`;
  } else {
    const hex = kanji.codePointAt(0).toString(16).toUpperCase();
    const url = `/kanji-dict/glyph/?q=U+${hex}`;
    return `<a href="${url}" class="px-1 rounded"><ruby>${kanji}<rt>${onkun}</rt></ruby></a>\n`;
  }
}

function getKanjiPanel(dict) {
  let i = 0;
  let html = "";
  for (const [index, onkuns] of dict) {
    if (i === 0) {
      html += `<details open><summary>${index}</summary><div>\n`;
    } else {
      html += `<details><summary>${index}</summary><div>\n`;
    }
    for (let i = 0; i < onkuns.length; i++) {
      const [onkun, kanji] = onkuns[i].split(" ");
      html += getKanjiLink(onkun, kanji);
    }
    html += "</div></details>";
    i++;
  }
  return html;
}

async function initOnkuns() {
  const dict = new Map();
  const file = await Deno.open("kanji.tsv");
  const lineStream = file.readable
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new TextLineStream());
  for await (const line of lineStream) {
    const arr = line.split("\t");
    const kanji = arr[1];
    const ons = arr[5].split(" ");
    const kuns = arr[6].split(" ");
    for (let i = 0; i < ons.length; i++) {
      const on = ons[i];
      if (on.length === 0) continue;
      const index = kanaToHira(on.slice(0, 2));
      const key = index[0].normalize("NFD")[0];
      const value = `${on} ${kanji}`;
      if (dict.has(key)) {
        const gramMap = dict.get(key);
        if (gramMap.has(index)) {
          gramMap.get(index).push(value);
        } else {
          gramMap.set(index, [value]);
        }
      } else {
        const gramMap = new Map();
        gramMap.set(index, [value]);
        dict.set(key, gramMap);
      }
    }
    for (let i = 0; i < kuns.length; i++) {
      const kun = kuns[i];
      if (kun.length === 0) continue;
      const index = kun.replace("-", "").slice(0, 2);
      const key = index[0].normalize("NFD")[0];
      const value = `${kun} ${kanji}`;
      if (dict.has(key)) {
        const gramMap = dict.get(key);
        if (gramMap.has(index)) {
          gramMap.get(index).push(value);
        } else {
          gramMap.set(index, [value]);
        }
      } else {
        const gramMap = new Map();
        gramMap.set(index, [value]);
        dict.set(key, gramMap);
      }
    }
  }
  for (const [_, gramMap] of dict) {
    for (const [index, array] of gramMap) {
      const sortedArray = array.sort((a, b) => a.localeCompare(b));
      gramMap.set(index, sortedArray);
    }
  }
  for (const [key, gramMap] of dict) {
    const sortedGramMap = new Map([...gramMap.entries()].sort((a, b) => {
      return a[0].localeCompare(b[0]);
    }));
    dict.set(key, sortedGramMap);
  }
  return dict;
}

function toKanjis(dict) {
  const kanjis = [];
  for (const onkuns of dict.values()) {
    for (let j = 0; j < onkuns.length; j++) {
      const kanji = onkuns[j].split(" ")[1];
      kanjis.push(kanji);
    }
  }
  return kanjis;
}

function getJoyoCount(kanjis, jinmei) {
  let count = 0;
  for (let i = 0; i < kanjis.length; i++) {
    if (jinmei.getGrade(kanjis[i]) === 0) count++;
  }
  return count;
}

function getJis4Count(kanjis, jisCode) {
  let count = 0;
  for (let i = 0; i < kanjis.length; i++) {
    if (jisCode.getGrade(kanjis[i]) >= 0) count++;
  }
  return count;
}

const eta = new Eta({ views: ".", cache: true });
const jkat = new Kanji(JKAT);
const jinmei = new Kanji(Jinmei);
const jisCode = new Kanji(JISCode);
const Onkuns = await initOnkuns();

const aiueos = Array.from(
  "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん",
);
for (let i = 0; i < aiueos.length; i++) {
  const aiueo = aiueos[i];
  const onkuns = Onkuns.get(aiueo);
  if (!onkuns) continue;
  const dir = `src/音訓/${aiueo}`;
  Deno.mkdirSync(dir, { recursive: true });
  const kanjis = toKanjis(onkuns);
  const joyoCount = getJoyoCount(kanjis, jinmei);
  const jis4Count = getJis4Count(kanjis, jisCode);
  const allCount = kanjis.length;
  const kanjiPanel = getKanjiPanel(onkuns);
  const html = eta.render("eta/onkun.eta", {
    joyoCount,
    jis4Count,
    allCount,
    aiueo,
    kanjiPanel,
  });
  Deno.writeTextFileSync(dir + "/index.html", html);
}
