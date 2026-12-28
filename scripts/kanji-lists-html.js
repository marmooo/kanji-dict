/**
 * Build pages of the current kanji/hanzi tables of each region:
 * China, Hong Kong, Taiwan, Japan, Korea and the common CJK table.
 * The character lists come from marmooo/kanji-tables, a collection of
 * the official tables with their sources.
 * Old tables (当用漢字表, 现代汉语常用字表, 简化字总表, ...) and
 * character sets (GB, Big5, JIS, ...) are not included.
 *
 * Preparation:
 *   git clone --depth 1 https://github.com/marmooo/kanji-tables.git
 *
 * Usage:
 *   deno task kanji-lists-html
 */
import { join } from "@std/path";
import { Eta } from "eta";

const tablesDir = Deno.env.get("KANJI_TABLES") ?? "kanji-tables";
const outDir = "src/漢字表";
const baseURL = "/kanji-dict/漢字表";

// reading: "pinyin" | "cantonese" (粤拼 + ピンイン) | "hangul" |
//          "onkun" (音・訓) | "common" (ピンイン・粤拼・ハングル・音訓)
// parts: [{ name, count, note, file }]; splitFiles reads <base>_<part.name>.txt per part
const regions = [
  {
    name: "中国",
    lang: "zh-Hans",
    tables: [
      {
        dir: "通用规范汉字表",
        title: "通用规范汉字表",
        year: 2013,
        short: "社会全体の漢字規範",
        lead: "2013年に公布された、中国の社会全体で使う漢字の規範です。" +
          "常用字の一级字、通用字の二级字、人名・地名・科学技術用字などの三级字に分かれています。" +
          "繁体字・異体字は附録の対照表によるものです。",
        reading: "pinyin",
        tongyong: true,
        continuous: true,
        file: "cn/通用规范汉字表.txt",
        splitFiles: true,
        parts: [
          {
            name: "一级字",
            count: 3500,
            note: "常用字",
          },
          {
            name: "二级字",
            count: 3000,
            note: "通用字",
          },
          {
            name: "三级字",
            count: 1605,
            note: "人名・地名・科学技術用字など",
          },
        ],
      },
      {
        dir: "义务教育常用字表",
        title: "义务教育语文课程常用字表",
        year: 2022,
        short: "義務教育の常用字3500字",
        lead: "『义务教育语文课程标准（2022年版）』附录の常用字表です。" +
          "収録する字は通用规范汉字表の一级字と同じで、ピンイン順に並んでいます。" +
          "字表一は第三学段（5〜6年生）の識字・書写の評価の基準となる字です。",
        reading: "pinyin",
        file: "cn/义务教育语文课程常用字表.txt",
        splitFiles: true,
        parts: [
          {
            name: "字表一",
            count: 2500,
            note: "評価の基準となる字",
          },
          {
            name: "字表二",
            count: 1000,
            note: "常用字のうち字表一以外の字",
          },
        ],
      },
      {
        dir: "识字写字教学基本字表",
        title: "识字写字教学基本字表",
        year: 2022,
        short: "小学校で最初に学ぶ基本の字",
        lead: "『义务教育语文课程标准（2022年版）』附录の基本字表です。" +
          "第一学段（1〜2年生）の教科書で、識字・書写の重点として先に学ぶ字で、" +
          "字形が簡単でよく使われ、多くは他の字の部品にもなります（ほぼ画数順）。",
        reading: "pinyin",
        form: true,
        parts: [{
          name: "",
          count: 300,
          file: "cn/识字写字教学基本字表.txt",
        }],
      },
      {
        dir: "汉字应用水平字表",
        title: "汉字应用水平等级及测试大纲字表",
        year: 2016,
        short: "漢字応用能力の検定用字表",
        lead:
          "『汉字应用水平等级及测试大纲』（GF 2002-2016、2016年修訂版）の字表です。" +
          "漢字の応用能力を測る検定のための表で、甲・乙・丙の三つの子表に分かれています。",
        reading: "pinyin",
        file: "cn/汉字应用水平字表.txt",
        splitFiles: true,
        parts: [
          { name: "甲表", count: 4000, note: "一般の社会生活で使う字" },
          { name: "乙表", count: 500, note: "甲表に次ぐ字" },
          { name: "丙表", count: 1000, note: "専門分野などで使う字" },
        ],
      },
      {
        dir: "国际中文教育汉字表",
        title: "国际中文教育中文水平等级标准汉字表",
        year: 2021,
        short: "HSKなどの国際中国語教育の字表",
        lead: "『国际中文教育中文水平等级标准』（GF 0025-2021）の漢字表です。" +
          "初等（一〜三级）・中等（四〜六级）・高等（七〜九级）の三等九级で、" +
          "HSKなどの国際中国語教育の基準になります。" +
          "多音・多義のために複数の級に現れる字は、最初に現れる級にだけ示しています。",
        reading: "pinyin",
        file: "cn/国际中文教育中文水平等级标准汉字表.txt",
        splitFiles: true,
        parts: [
          { name: "一级", count: 300, note: "初等" },
          { name: "二级", count: 300, note: "初等" },
          { name: "三级", count: 300, note: "初等" },
          { name: "四级", count: 300, note: "中等" },
          { name: "五级", count: 300, note: "中等" },
          { name: "六级", count: 300, note: "中等" },
          { name: "高等", count: 1200, note: "七〜九级" },
        ],
      },
      {
        dir: "国际中文教育手写汉字表",
        title: "国际中文教育中文水平等级标准手写汉字表",
        year: 2021,
        short: "手書きで書けるようにする字",
        lead:
          "『国际中文教育中文水平等级标准』（GF 0025-2021）の手写漢字表です。" +
          "読めるだけでなく、手書きで書けるようにする字を初級・中級・高級に分けています。",
        reading: "pinyin",
        file: "cn/国际中文教育中文水平等级标准手写汉字表.txt",
        splitFiles: true,
        parts: [
          { name: "初级", count: 300, note: "初等レベルで手書きする字" },
          { name: "中级", count: 400, note: "中等レベルで手書きする字" },
          { name: "高级", count: 500, note: "高等レベルで手書きする字" },
        ],
      },
      {
        dir: "现代常用独体字规范",
        split: "strokes",
        title: "现代常用独体字规范",
        year: 2009,
        short: "部品に分けられない常用の独体字",
        lead: "『现代常用独体字规范』（GF 0013-2009）の独体字です。" +
          "それ以上部品に分けられない、常用の単独の字形を集めた表です。",
        reading: "pinyin",
        parts: [{
          name: "",
          count: 256,
          file: "cn/现代常用独体字表.txt",
        }],
      },
      {
        dir: "古籍印刷通用字规范字形表",
        staticChunks: 1000,
        title: "古籍印刷通用字规范字形表",
        year: 2021,
        short: "古籍の印刷に使う字形の規範",
        lead: "『古籍印刷通用字规范字形表』（GB/Z 40637-2021）です。" +
          "古典籍を印刷・出版するときに使う字形の規範で、ピンイン順に並んでいます。",
        reading: "pinyin",
        parts: [{
          name: "",
          count: 14250,
          file: "cn/古籍印刷通用字规范字形表.txt",
        }],
      },
      {
        dir: "简化字总表",
        variants: true,
        title: "简化字总表",
        year: 1986,
        short: "簡体字と繁体字の対照",
        lead:
          "1986年に公布された简化字总表です。第一表・第二表・第三表と附录に分かれ、繁体字を併記しています。",
        reading: "pinyin",
        file: "cn/简化字总表.txt",
        splitFiles: true,
        parts: [
          { name: "第一表", count: 350, note: "偏旁として使わない簡化字" },
          { name: "第二表", count: 146, note: "簡化偏旁14を含む" },
          { name: "第三表", count: 1755, note: "簡化偏旁で作られた簡化字" },
          { name: "附录", count: 39, note: "簡化字の補遺" },
        ],
      },
      {
        dir: "第一批异体字整理表",
        variants: true,
        title: "第一批异体字整理表",
        year: 1955,
        short: "異体字の整理表",
        lead:
          "1955年に公布された第一批异体字整理表です。選用字と整理された異体字を示しています。",
        reading: "pinyin",
        file: "cn/第一批异体字整理表.txt",
        parts: [
          { name: "", count: 810, note: "" },
        ],
      },
      {
        dir: "现代汉语常用字表",
        title: "现代汉语常用字表",
        year: 1988,
        short: "1988年の常用字表",
        lead:
          "1988年に公布された现代汉语常用字表です。通用规范汉字表の前身にあたります。",
        reading: "pinyin",
        file: "cn/现代汉语常用字表.txt",
        splitFiles: true,
        parts: [
          { name: "常用字", count: 2500, note: "使用頻度の高い字" },
          { name: "次常用字", count: 1000, note: "常用字に次ぐ字" },
        ],
      },
      {
        dir: "现代汉语通用字表",
        split: "strokes",
        title: "现代汉语通用字表",
        year: 1988,
        short: "1988年の通用字表",
        lead: "1988年に公布された现代汉语通用字表です。",
        reading: "pinyin",
        file: "cn/现代汉语通用字表.txt",
        parts: [
          { name: "", count: 7000, note: "" },
        ],
      },
      {
        dir: "汉字部首表",
        title: "汉字部首表",
        year: 2009,
        short: "中国の部首201",
        lead:
          "GF 0011-2009汉字部首表の主部首201字です。附形部首は含めていません。",
        reading: "pinyin",
        file: "cn/汉字部首表.txt",
        splitFiles: true,
        parts: [
          { name: "1画", count: 5, note: "" },
          { name: "2画", count: 21, note: "" },
          { name: "3画", count: 34, note: "" },
          { name: "4画", count: 39, note: "" },
          { name: "5画", count: 22, note: "" },
          { name: "6画", count: 27, note: "" },
          { name: "7画", count: 19, note: "" },
          { name: "8画", count: 11, note: "" },
          { name: "9画", count: 9, note: "" },
          { name: "10画", count: 4, note: "" },
          { name: "11画", count: 3, note: "" },
          { name: "12画", count: 3, note: "" },
          { name: "13画", count: 2, note: "" },
          { name: "14画", count: 1, note: "" },
          { name: "17画", count: 1, note: "" },
        ],
      },
    ],
  },
  {
    name: "香港",
    lang: "zh-Hant",
    tables: [
      {
        dir: "常用字字形表",
        split: "strokes",
        title: "香港《常用字字形表》",
        year: 2007,
        short: "香港の常用字の字形規範",
        lead: "香港の『常用字字形表』（2000年修訂版を基礎とする重排本）です。" +
          "香港で常用する字の標準的な字形を示した表で、異体字も併せて示されています。",
        reading: "cantonese",
        variants: true,
        parts: [{
          name: "",
          count: 4762,
          file: "hk/常用字字形表.txt",
        }],
      },
    ],
  },
  {
    name: "台湾",
    lang: "zh-Hant",
    tables: [
      {
        dir: "常用國字標準字體表",
        split: "strokes",
        title: "臺灣《常用國字標準字體表》",
        year: 1982,
        short: "台湾の常用字（甲表）",
        lead:
          "台湾教育部が1982年（民国71年）に公告した常用國字の標準字体表で、" +
          "いわゆる「甲表」です。",
        reading: "pinyin",
        parts: [{
          name: "",
          count: 4808,
          file: "tw/常用國字標準字體表.txt",
        }],
      },
      {
        dir: "次常用國字標準字體表",
        split: "strokes",
        title: "臺灣《次常用國字標準字體表》",
        year: 1982,
        short: "台湾の次常用字（乙表）",
        lead: "台湾教育部の次常用國字の標準字体表で、いわゆる「乙表」です。" +
          "原表は6343字で、待考正字5字と単位詞9字を除いた6329字です。",
        reading: "pinyin",
        parts: [{
          name: "",
          count: 6329,
          file: "tw/次常用國字標準字體表.txt",
        }],
      },
      {
        dir: "本土語言成果參考字表",
        split: "strokes",
        title: "臺灣《本土語言成果參考字表》",
        year: 2023,
        short: "台湾語・客家語の参考字表",
        lead: "台湾教育部の本土語言（台湾語・客家語）の成果参考字表です。" +
          "台湾語・客家語を漢字で書くときの参考になる字を集めています。",
        reading: "pinyin",
        parts: [{
          name: "",
          count: 6792,
          file: "tw/本土語言成果參考字表.txt",
        }],
      },
      {
        dir: "罕用國字標準字體表",
        staticChunks: 1000,
        title: "臺灣《罕用國字標準字體表》",
        year: 1983,
        short: "台湾の罕用字（丙表）",
        lead:
          "台湾教育部の罕用國字標準字體表です。公式18318字のうち、画像表示のみの6字などを除いています。",
        reading: "pinyin",
        file: "tw/罕用國字標準字體表.txt",
        parts: [
          { name: "", count: 18313, note: "" },
        ],
      },
      {
        dir: "新增正字",
        split: "strokes",
        title: "臺灣新增正字",
        year: 2000,
        short: "台湾の新增正字",
        lead:
          "台湾教育部『異體字字典』正字表の新增正字です。公式465字のうち、画像表示のみの57字などを除いています。",
        reading: "pinyin",
        file: "tw/新增正字.txt",
        parts: [
          { name: "", count: 409, note: "" },
        ],
      },
    ],
  },
  {
    name: "日本",
    lang: "ja",
    tables: [
      {
        dir: "常用漢字表",
        split: "onRow",
        title: "常用漢字表",
        year: 2010,
        short: "一般の社会生活で使う漢字の目安",
        lead: "2010年（平成22年）に内閣告示された常用漢字表です。" +
          "配当は当辞書の学年区分によるもので、字をクリックすると書き順などのページへ進みます。" +
          "異体字の欄は、印刷字体と手書き字体で形が分かれる4字の別形です。",
        reading: "onkun",
        variants: true,
        grade: true,
        parts: [{
          name: "",
          count: 2136,
          file: "jp/常用漢字表.txt",
        }],
      },
      {
        dir: "学年別漢字配当表",
        title: "学年別漢字配当表",
        year: 2017,
        short: "小学校で学年ごとに学ぶ漢字",
        lead: "小学校で学年ごとに配当された漢字（教育漢字）です。" +
          "2017年（平成29年）公告、2020年（令和2年）から実施されています。",
        reading: "onkun",
        file: "jp/学年別漢字配当表.txt",
        splitFiles: true,
        parts: [
          { name: "小学1年生", count: 80, note: "1年生で習う漢字" },
          { name: "小学2年生", count: 160, note: "2年生で習う漢字" },
          { name: "小学3年生", count: 200, note: "3年生で習う漢字" },
          { name: "小学4年生", count: 202, note: "4年生で習う漢字" },
          { name: "小学5年生", count: 193, note: "5年生で習う漢字" },
          { name: "小学6年生", count: 191, note: "6年生で習う漢字" },
        ],
      },
      {
        dir: "人名用漢字表",
        variants: true,
        title: "人名用漢字表",
        year: 1951,
        short: "子の名に使える漢字",
        lead:
          "戸籍法施行規則別表第三の人名用漢字です。一の表は人名用漢字、二の表は常用漢字の異体字です。",
        reading: "onkun",
        file: "jp/人名用漢字表.txt",
        splitFiles: true,
        parts: [
          { name: "一の表", count: 634, note: "人名用漢字" },
          { name: "二の表", count: 212, note: "常用漢字の異体字" },
        ],
      },
      {
        dir: "表外漢字字体表",
        split: "strokes",
        variants: true,
        title: "表外漢字字体表",
        year: 2000,
        short: "常用漢字表の外の標準字体",
        lead:
          "2000年の文化審議会答申「表外漢字字体表」です。印刷標準字体を示し、簡易慣用字体22字を併記しています。",
        reading: "onkun",
        file: "jp/表外漢字字体表.txt",
        parts: [
          { name: "", count: 1022, note: "" },
        ],
      },
      {
        dir: "当用漢字表",
        split: "onRow",
        variants: true,
        title: "当用漢字表",
        year: 1946,
        short: "常用漢字表の前身（1946年）",
        lead:
          "1946年に内閣告示された当用漢字表です。主字の多くは旧字体で、簡易字体の注記を併記しています。",
        reading: "onkun",
        file: "jp/当用漢字表.txt",
        parts: [
          { name: "", count: 1850, note: "" },
        ],
      },
      {
        dir: "当用漢字字体表",
        split: "onRow",
        variants: true,
        title: "当用漢字字体表",
        year: 1949,
        short: "新字体の元（1949年）",
        lead:
          "1949年に内閣告示された当用漢字字体表です。新字体と旧字体の対照333組を併記しています。",
        reading: "onkun",
        file: "jp/当用漢字字体表.txt",
        parts: [
          { name: "", count: 1850, note: "" },
        ],
      },
      {
        dir: "新旧字体対照表",
        title: "新旧字体対照表",
        short: "新字と旧字の対照（公式415組）",
        lead: "新字体と旧字体の対照表です。単一の公式表がないため、" +
          "常用漢字表の丸括弧の康熙字典体362組を核に、当用漢字字体表の新旧対照333組、" +
          "人名用漢字の字体の対、表外漢字字体表の簡易慣用字体22字をマージした415組です。" +
          "✓はその組が各出典に含まれることを示します。MJ・住基・Unihanは照合結果です。" +
          "MJ起因の大規模な異体字対照は別ページに分けています。",
        reading: "onkun",
        variants: true,
        checkCols: ["常用", "当用", "人名用", "表外", "MJ", "住基", "Unihan"],
        file: "jp/新旧字体対照表.txt",
        parts: [{ name: "", count: 413, note: "" }],
      },
      {
        dir: "異体字対照表",
        split: "strokes",
        title: "異体字対照表（MJ）",
        year: 2024,
        short: "MJ文字情報の異体字対照",
        lead:
          "法務省・IPAのMJ文字情報一覧表とMJ縮退マップ（CC BY-SA 2.1 JP、IPA著作物）の" +
          "戸籍の親字・正字関係による異体字対照です。住基はMJ一覧表の住基ネット統一文字コード欄による照合です。" +
          "",
        reading: "onkun",
        variants: true,
        sourceCol: true,
        file: "jp/異体字対照表.txt",
        parts: [{ name: "", count: 6944, note: "" }],
      },
      {
        dir: "MJ文字情報一覧表",
        staticChunks: 1000,
        title: "MJ文字情報一覧表",
        year: 2024,
        short: "戸籍・住基の文字基盤",
        lead:
          "法務省・IPAのMJ文字情報一覧表（CC BY-SA 2.1 JP、IPA著作物）です。単独の符号位置を持つ漢字52604字で、IVSのみの字は除いています。",
        reading: "onkun",
        definition: true,
        file: "jp/MJ文字情報一覧表.txt",
        parts: [
          { name: "", count: 52604, note: "" },
        ],
      },
    ],
  },
  {
    name: "韓国",
    lang: "ko",
    tables: [
      {
        dir: "漢文教育用基礎漢字",
        title: "漢文教育用基礎漢字",
        year: 2000,
        short: "韓国の漢文教育の基礎漢字",
        lead: "韓国の漢文教育用基礎漢字（2000年修訂版）です。" +
          "前半が中学校用、後半が高等学校用です。読みはハングル表記です。",
        reading: "hangul",
        file: "kr/漢文教育用基礎漢字.txt",
        splitFiles: true,
        parts: [
          { name: "中学校", count: 900, note: "中学校で習う字" },
          { name: "高等学校", count: 900, note: "高等学校で習う字" },
        ],
      },
      {
        dir: "人名用漢字",
        split: "strokes",
        title: "韓国人名用漢字",
        year: 1991,
        short: "韓国の人名に使える漢字",
        lead:
          "大法院規則で定められた韓国の人名用漢字（인명용 한자）です。私用符号の405字を除いています。",
        reading: "hangul",
        file: "kr/人名用漢字.txt",
        parts: [
          { name: "", count: 9090, note: "" },
        ],
      },
    ],
  },
  {
    name: "中日韓共通",
    lang: "zh-Hans",
    tables: [
      {
        dir: "中日韩共用常见八百汉字表",
        title: "中日韩共用常见八百汉字表",
        year: 2014,
        short: "中国・日本・韓国で共通する常用字",
        lead: "2014年に公布された、中国・日本・韓国で共通して使われる" +
          "常用の漢字の表です。漢字の欄は中国の規範字形、" +
          "他地域の字形の欄は繁体字や日本・韓国の字形です。",
        reading: "common",
        variants: true,
        parts: [{
          name: "",
          count: 808,
          file: "cjk/中日韩共用常见八百汉字表.txt",
        }],
      },
      {
        dir: "日中韓台香共通字表",
        title: "日中韓台香共通字表",
        short: "5地域の常用字の共通・相違",
        lead:
          "日本常用漢字表・中国通用规范汉字表一级・韓国漢文教育用基礎漢字・" +
          "台湾常用國字標準字體表・香港常用字字形表の和集合です。" +
          "✓はその地域の表に含まれることを示します。" +
          "同じ符号位置の字だけを共通と数えるため、国と國のような字形の違いは別字として扱います。",
        reading: "common",
        checkCols: ["日本", "中国", "韓国", "台湾", "香港"],
        dynamic: true,
        file: "cjk/日中韓台香共通字表.txt",
        splitFiles: true,
        parts: [
          {
            name: "5地域共通",
            count: 976,
            note: "日・中・韓・台・香すべてに入る字",
          },
          { name: "4地域共通", count: 754, note: "4地域に入る字" },
          { name: "3地域共通", count: 1324, note: "3地域に入る字" },
          { name: "2地域共通", count: 1805, note: "2地域に入る字" },
          { name: "1地域のみ", count: 1528, note: "1地域にだけ入る字" },
        ],
      },
    ],
  },
  {
    name: "シンガポール",
    lang: "zh-Hans",
    tables: [
      {
        dir: "欢乐伙伴小学华文生字表",
        title: "欢乐伙伴小学华文生字表",
        year: 2015,
        short: "シンガポールの小学校の生字表",
        lead:
          "シンガポール教育部の《欢乐伙伴》小学华文生字表（2015年課程）です。学年・学期ごとに分けています。",
        reading: "pinyin",
        file: "sg/欢乐伙伴小学华文生字表.txt",
        splitFiles: true,
        parts: [
          { name: "一上", count: 153, note: "1年生前期の生字" },
          { name: "一下", count: 153, note: "1年生後期の生字" },
          { name: "二上", count: 171, note: "2年生前期の生字" },
          { name: "二下", count: 153, note: "2年生後期の生字" },
          { name: "三上", count: 155, note: "3年生前期の生字" },
          { name: "三下", count: 127, note: "3年生後期の生字" },
          { name: "四上", count: 175, note: "4年生前期の生字" },
          { name: "四下", count: 132, note: "4年生後期の生字" },
          { name: "五上", count: 141, note: "5年生前期の生字" },
          { name: "五下", count: 126, note: "5年生後期の生字" },
          { name: "六上", count: 102, note: "6年生前期の生字" },
          { name: "六下", count: 67, note: "6年生後期の生字" },
        ],
      },
    ],
  },
  {
    name: "文字コード",
    lang: "ja",
    tables: [
      {
        dir: "JIS X 0208",
        title: "JIS X 0208",
        year: 1978,
        short: "日本のJIS第1・第2水準",
        lead: "JIS X 0208の漢字です。第1水準と第2水準に分かれています。",
        reading: "onkun",
        file: "charset/JIS_X_0208.txt",
        splitFiles: true,
        parts: [
          { name: "第1水準", count: 2965, note: "使用頻度の高い漢字" },
          { name: "第2水準", count: 3390, note: "第1水準以外の漢字" },
        ],
      },
      {
        dir: "JIS X 0213",
        title: "JIS X 0213",
        year: 2000,
        short: "日本のJIS第3・第4水準",
        lead: "JIS X 0213の漢字です。第3水準と第4水準に分かれています。",
        reading: "onkun",
        file: "charset/JIS_X_0213.txt",
        splitFiles: true,
        parts: [
          { name: "第3水準", count: 1259, note: "JIS X 0213で追加された漢字" },
          { name: "第4水準", count: 2436, note: "JIS X 0213で追加された漢字" },
        ],
      },
      {
        dir: "GB-T 2312",
        title: "GB/T 2312",
        year: 1980,
        short: "中国のGB/T 2312一级・二级",
        lead: "GB/T 2312の漢字です。一级汉字と二级汉字に分かれています。",
        reading: "pinyin",
        file: "charset/GB-T_2312.txt",
        splitFiles: true,
        parts: [
          { name: "一级汉字", count: 3755, note: "常用漢字（ピンイン順）" },
          { name: "二级汉字", count: 3008, note: "次常用漢字（部首・画数順）" },
        ],
      },
      {
        dir: "Big5",
        title: "Big5",
        year: 1984,
        short: "台湾のBig5常用・次常用",
        lead: "Big5の漢字です。常用漢字と次常用漢字に分かれています。",
        reading: "pinyin",
        file: "charset/Big5.txt",
        splitFiles: true,
        parts: [
          { name: "常用漢字", count: 5401, note: "Big5の常用漢字" },
          { name: "次常用漢字", count: 7652, note: "Big5の次常用漢字" },
        ],
      },
      {
        dir: "HKSCS",
        split: "strokes",
        title: "HKSCS",
        year: 1999,
        short: "香港の增補字符集",
        lead:
          "香港增補字符集（HKSCS）のBig5追加分の漢字です。版により字数が変わります。",
        reading: "cantonese",
        file: "charset/HKSCS.txt",
        parts: [
          { name: "", count: 4491, note: "" },
        ],
      },
      {
        dir: "JIS X 0212",
        split: "strokes",
        title: "JIS X 0212",
        year: 1990,
        short: "日本のJIS補助漢字",
        lead: "JIS X 0212の補助漢字です。",
        reading: "onkun",
        file: "charset/JIS_X_0212.txt",
        parts: [
          { name: "", count: 5801, note: "" },
        ],
      },
      {
        dir: "KS X 1001",
        split: "strokes",
        title: "KS X 1001",
        year: 1974,
        short: "韓国のKS X 1001",
        lead: "KS X 1001の漢字です。",
        reading: "hangul",
        file: "charset/KS_X_1001.txt",
        parts: [
          { name: "", count: 4888, note: "" },
        ],
      },
      {
        dir: "CNS 11643",
        title: "CNS 11643",
        year: 1986,
        short: "台湾のCNS 11643",
        lead:
          "CNS 11643の漢字です。字面ごとに分け、標準の符号位置を持つ字だけを収録しています。",
        reading: "pinyin",
        file: "charset/CNS_11643.txt",
        splitFiles: true,
        parts: [
          { name: "第1字面", count: 5413, note: "" },
          { name: "第2字面", count: 7651, note: "" },
          { name: "第3字面", count: 6399, note: "" },
          { name: "第4字面", count: 7289, note: "" },
          { name: "第5字面", count: 8604, note: "" },
          { name: "第6字面", count: 6384, note: "" },
          { name: "第7字面", count: 6541, note: "" },
          { name: "第9字面", count: 5, note: "" },
          { name: "第10字面", count: 8810, note: "" },
          { name: "第11字面", count: 4558, note: "" },
          { name: "第12字面", count: 1156, note: "" },
          { name: "第13字面", count: 1427, note: "" },
          { name: "第14字面", count: 3986, note: "" },
          { name: "第15字面", count: 8316, note: "" },
          { name: "第17字面", count: 1, note: "" },
          { name: "第18字面", count: 7, note: "" },
          { name: "第19字面", count: 1049, note: "" },
          { name: "第24字面", count: 1, note: "" },
        ],
      },
      {
        dir: "TCVN 5773",
        split: "strokes",
        title: "TCVN 5773",
        year: 1993,
        short: "ベトナムのTCVN 5773",
        lead:
          "ベトナムのTCVN 5773:1993の漢字・字喃です。UnihanのkIRG_VSource（V0）によります。",
        reading: "pinyin",
        file: "charset/TCVN_5773.txt",
        parts: [{ name: "", count: 2345, note: "" }],
      },
      {
        dir: "TCVN 6056",
        split: "strokes",
        title: "TCVN 6056",
        year: 1995,
        short: "ベトナムのTCVN 6056",
        lead:
          "ベトナムのTCVN 6056:1995の漢字です。UnihanのkIRG_VSource（V1）によります。",
        reading: "pinyin",
        file: "charset/TCVN_6056.txt",
        parts: [{ name: "", count: 3309, note: "" }],
      },
      {
        dir: "GB/T 12345",
        split: "strokes",
        title: "GB/T 12345",
        year: 1990,
        short: "中国のGB/T 12345",
        lead:
          "GB/T 12345-1990の漢字です。UnihanのkIRG_GSource（G1）によります。",
        reading: "pinyin",
        file: "charset/GB-T_12345.txt",
        parts: [{ name: "", count: 2202, note: "" }],
      },
      {
        dir: "GB/T 16500",
        split: "strokes",
        title: "GB/T 16500",
        year: 1998,
        short: "中国のGB/T 16500",
        lead:
          "GB/T 16500-1998の漢字です。UnihanのkIRG_GSource（GE）によります。",
        reading: "pinyin",
        file: "charset/GB-T_16500.txt",
        parts: [{ name: "", count: 3763, note: "" }],
      },
      {
        dir: "KS X 1002",
        split: "strokes",
        title: "KS X 1002",
        year: 1991,
        short: "韓国のKS X 1002",
        lead:
          "韓国のKS X 1002の漢字です。UnihanのkIRG_KSource（K1）によります。",
        reading: "pinyin",
        file: "charset/KS_X_1002.txt",
        parts: [{ name: "", count: 2856, note: "" }],
      },
      {
        dir: "VHN 01",
        split: "strokes",
        title: "VHN 01",
        year: 1998,
        short: "ベトナムのVHN 01",
        lead:
          "ベトナムのVHN 01:1998の漢字・字喃です。UnihanのkIRG_VSource（V2）によります。",
        reading: "pinyin",
        file: "charset/VHN_01.txt",
        parts: [{ name: "", count: 3198, note: "" }],
      },
      {
        dir: "VHN 02",
        split: "strokes",
        title: "VHN 02",
        year: 1998,
        short: "ベトナムのVHN 02",
        lead:
          "ベトナムのVHN 02:1998の漢字・字喃です。UnihanのkIRG_VSource（V3）によります。",
        reading: "pinyin",
        file: "charset/VHN_02.txt",
        parts: [{ name: "", count: 533, note: "" }],
      },
      {
        dir: "TCVN 6909",
        split: "strokes",
        title: "TCVN 6909",
        year: 2001,
        short: "ベトナムのTCVN 6909",
        lead:
          "ベトナムのTCVN 6909:2001の漢字・字喃です。UnihanのkIRG_VSource（V0+V1+V2+V3）の和集合によります。",
        reading: "pinyin",
        file: "charset/TCVN_6909.txt",
        parts: [{ name: "", count: 9385, note: "" }],
      },
      {
        dir: "GBK",
        staticChunks: 1000,
        title: "GBK",
        year: 1993,
        short: "中国のGBK",
        lead: "中国のGBKの漢字です。",
        reading: "pinyin",
        file: "charset/GBK.txt",
        parts: [{ name: "", count: 20902, note: "" }],
      },
      {
        dir: "Johab",
        split: "strokes",
        title: "Johab",
        year: 1992,
        short: "韓国のJohab",
        lead: "韓国の組合型符号Johabの漢字です。",
        reading: "pinyin",
        file: "charset/Johab.txt",
        parts: [{ name: "", count: 4256, note: "" }],
      },
      {
        dir: "Kho Chữ Hán Nôm Mã Hoá",
        split: "strokes",
        title: "Kho Chữ Hán Nôm Mã Hoá",
        year: 2008,
        short: "ベトナムの漢喃コード表",
        lead:
          "ベトナムのKho Chữ Hán Nôm Mã Hoá（漢喃コード表）の漢字・字喃です。UnihanのkIRG_VSource（V4）によります。",
        reading: "pinyin",
        file: "charset/Kho_Chu_Han_Nom.txt",
        parts: [{ name: "", count: 2008, note: "" }],
      },
    ],
  },
];

const gradeDirs = [
  "",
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
const gradeNames = [
  "",
  "小学1年",
  "小学2年",
  "小学3年",
  "小学4年",
  "小学5年",
  "小学6年",
  "中学1〜2年",
  "中学3年",
  "高校",
  "常用漢字",
  "漢検準1級",
  "漢検1級",
];
const radicals = Array.from(
  "一丨丶丿乙亅二亠人儿入八冂冖冫几凵刀力勹匕匚匸十卜卩厂厶又口囗土士夂夊夕大女子宀寸小尢尸屮山巛工己巾干幺广廴廾弋弓彐彡彳心戈戶手支攴文斗斤方无日曰月木欠止歹殳毋比毛氏气水火爪父爻爿片牙牛犬玄玉瓜瓦甘生用田疋疒癶白皮皿目矛矢石示禸禾穴立竹米糸缶网羊羽老而耒耳聿肉臣自至臼舌舛舟艮色艸虍虫血行衣襾見角言谷豆豕豸貝赤走足身車辛辰辵邑酉釆里金長門阜隶隹雨靑非面革韋韭音頁風飛食首香馬骨高髟鬥鬯鬲鬼魚鳥鹵鹿麥麻黃黍黑黹黽鼎鼓鼠鼻齊齒龍龜龠",
);

function escapeHTML(text) {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function readLines(path) {
  return Deno.readTextFileSync(path).replace(/^\uFEFF/, "").split(/\r?\n/);
}

// data/unihan.tsv is generated by scripts/build-unihan.js
// columns: char, variants..., kDefinition, kJapanese, kJapaneseOn,
// kJapaneseKun, kMandarin, kCantonese, kZhuang, kFanqie, kHangul, ...
function loadUnihan() {
  const map = new Map();
  for (const line of readLines("data/unihan.tsv")) {
    const c = line.split("\t");
    map.set(c[0], {
      definition: c[8] ?? "",
      pinyin: c[12] ?? "",
      cantonese: c[13] ?? "",
      // "일:0E" / "료:0E 요:0": drop the source marks after ":"
      hangul: [...new Set((c[16] ?? "").split(" ").map((s) => s.split(":")[0]))]
        .join(" "),
    });
  }
  return map;
}

// kanji.tsv is generated by scripts/build-tsv.js
// columns: code, char, unicode, jis, grade, on, kun, strokes, radicalId, ...
function loadKanji() {
  const map = new Map();
  for (const line of readLines("kanji.tsv")) {
    const c = line.split("\t");
    if (c.length < 10) continue;
    map.set(c[1], {
      grade: Number(c[4]),
      on: c[5],
      kun: c[6],
      strokes: c[7],
      radicalId: c[8].split(" ")[0],
    });
  }
  return map;
}

// One character per line. "# 1画" headers give the stroke count.
// "人（亻）" is a radical form, "丟〔丢〕" / "俱﹝倶﹞" are variant forms,
// and a trailing "※" marks a note in the source file.
function parseList(path, expected) {
  const entries = [];
  let strokes = "";
  for (const rawLine of readLines(path)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith("#")) {
      const match = line.match(/^# (\d+)画$/);
      if (match) strokes = match[1];
      continue;
    }
    const [head, traditional = "", others = ""] = line.split("\t");
    const chars = Array.from(head);
    const entry = {
      char: chars[0],
      variants: [],
      form: "",
      note: "",
      strokes,
      traditional: traditional.split(" ").filter(Boolean),
      others: others.split(" ").filter(Boolean),
    };
    let i = 1;
    while (i < chars.length) {
      const c = chars[i];
      if (c === "※") {
        entry.note = "※";
        i++;
      } else if (c === "（" || c === "〔" || c === "﹝") {
        const close = c === "（" ? "）" : c === "〔" ? "〕" : "﹞";
        const group = [];
        i++;
        while (i < chars.length && chars[i] !== close) group.push(chars[i++]);
        i++; // closing bracket
        if (c === "（") entry.form = group.join("");
        else entry.variants.push(...group);
      } else {
        throw new Error(`Unexpected line: ${line} in ${path}`);
      }
    }
    entries.push(entry);
  }
  if (entries.length !== expected) {
    throw new Error(`Expected ${expected}, got ${entries.length}: ${path}`);
  }
  return entries;
}

const unihan = loadUnihan();
const kanji = loadKanji();
const gradePageCache = new Map();

function charURL(char) {
  const info = kanji.get(char);
  const dir = info ? gradeDirs[info.grade] : "";
  if (dir) {
    const key = `${dir}/${char}`;
    if (!gradePageCache.has(key)) {
      let exists = false;
      try {
        exists = Deno.statSync(join("src", dir, char, "index.html")).isFile;
      } catch {
        exists = false;
      }
      gradePageCache.set(key, exists);
    }
    // grade pages have stroke order etc.; glyph pages cover every character
    if (gradePageCache.get(key)) return `/kanji-dict/${dir}/${char}/`;
  }
  return `/kanji-dict/glyph/?q=${encodeURIComponent(char)}`;
}

function charLink(char) {
  return `<a href="${charURL(char)}">${escapeHTML(char)}</a>`;
}

function variantCell(chars, lang) {
  const links = chars.map((char) =>
    Array.from(char).length > 1 ? escapeHTML(char) : charLink(char)
  );
  return `<td class="hanzi" lang="${lang}">${links.join(" ")}</td>`;
}

function textCell(text, lang = "") {
  const attr = lang ? ` lang="${lang}"` : "";
  return `<td${attr}>${escapeHTML(text)}</td>`;
}

function strokesCell(entry) {
  const strokes = kanji.get(entry.char)?.strokes || entry.strokes;
  const value = strokes ? Number(strokes) : 999;
  if (!strokes) return `<td data-value="${value}"></td>`;
  return `<td data-value="${value}"><a href="/kanji-dict/画数/${strokes}画/">${
    escapeHTML(strokes)
  }</a></td>`;
}

function radicalCell(entry) {
  const id = kanji.get(entry.char)?.radicalId;
  if (id === undefined || id === "") return "<td></td>";
  const radical = radicals[Number(id)];
  if (!radical) return "<td></td>";
  return `<td class="text-nowrap"><a href="/kanji-dict/部首/${radical}部/">` +
    `${radical}部</a></td>`;
}

// returns [headers, row cells] for one entry
function rowCells(table, region, entry, number) {
  const u = unihan.get(entry.char) ?? {};
  const k = kanji.get(entry.char) ?? {};
  const headers = ["No.", "漢字"];
  const cells = [
    `<td data-value="${number}">${number}</td>`,
    `<td class="hanzi" lang="${region.lang}">${charLink(entry.char)}` +
    `${entry.note}</td>`,
  ];
  const add = (header, cell) => {
    headers.push(header);
    cells.push(cell);
  };
  if (table.variants) {
    add(
      table.reading === "common" ? "他地域の字形" : "異体字",
      variantCell(entry.variants, region.lang),
    );
  }
  if (table.reading === "pinyin" || table.reading === "common") {
    add("ピンイン", textCell(u.pinyin ?? ""));
  }
  if (table.reading === "cantonese" || table.reading === "common") {
    add("広東語", textCell(u.cantonese ?? ""));
  }
  if (table.reading === "cantonese") {
    add("ピンイン", textCell(u.pinyin ?? ""));
  }
  if (table.reading === "hangul" || table.reading === "common") {
    add("ハングル", textCell(u.hangul ?? "", "ko"));
  }
  if (table.reading === "onkun") {
    add("音", textCell(k.on ?? ""));
    add("訓", textCell(k.kun ?? ""));
  }
  if (table.reading === "common") {
    const onkun = [k.on, k.kun].filter(Boolean).join(" / ");
    add("音訓", textCell(onkun));
  }
  if (table.checkCols) {
    const tags = entry.traditional.join("・").split("・")
      .map((t) => t.split("（")[0]);
    for (const col of table.checkCols) {
      add(col, textCell(tags.includes(col) ? "✓" : ""));
    }
  } else if (table.sourceCol) {
    add("出典", textCell(entry.traditional.join(" ")));
  }
  if (table.tongyong) {
    add("繁体字", variantCell(entry.traditional, "zh-Hant"));
    add("異体字", variantCell(entry.others, "zh-Hant"));
  }
  if (table.form) {
    add("部首の形", variantCell(entry.form ? [entry.form] : [], region.lang));
  }
  if (table.reading !== "common") {
    add("画数", strokesCell(entry));
    add("部首", radicalCell(entry));
  }
  if (table.grade) {
    add("配当", textCell(gradeNames[k.grade] ?? ""));
  }
  add("定義", textCell(u.definition ?? "", "en"));
  return [headers, cells];
}

function renderTable(table, region, entries, startNumber) {
  return renderDynamicTable(
    table,
    region,
    entries.map((entry, i) => ({
      ...entry,
      number: entry.number ?? startNumber + i,
    })),
  );
}

function renderDynamicTable(table, region, entries) {
  let headers = [];
  const rows = entries.map((entry, i) => {
    const [h, cells] = rowCells(table, region, entry, entry.number ?? i + 1);
    headers = h;
    const splitHeader = table.dynamic
      ? "共通地域数"
      : table.split === "pinyin"
      ? "ピンイン頭文字"
      : table.split === "onRow"
      ? "音読み行"
      : null;
    if (splitHeader) {
      headers = [...h.slice(0, 2), splitHeader, ...h.slice(2)];
      cells.splice(
        2,
        0,
        `<td>${
          table.dynamic
            ? (entry.partName ?? "").charAt(0)
            : entry.partName ?? ""
        }</td>`,
      );
    }
    return `<tr>${cells.join("")}</tr>`;
  });
  const head = headers.map((header) => `<th>${header}</th>`).join("");
  const search = headers
    .map(() =>
      `<th><input class="form-control" type="search" placeholder="検索"></th>`
    )
    .join("");
  const pagination = entries.length > 20000
    ? `<div id="kanjiPagination" style="min-height:38px"></div>`
    : "";
  return pagination +
    `<div class="mb-2"><button id="charsOnly" class="btn btn-outline-secondary" type="button">字だけ表示</button></div>
<div class="table-responsive"><table id="kanjiDynamic" class="table table-sm table-striped table-bordered kanji-table">
<thead><tr>${head}</tr><tr>${search}</tr></thead>
<tbody>
${rows.join("\n")}
</tbody>
</table></div>
<script type="module">
import { Resizable, Sortable, Table } from "https://cdn.jsdelivr.net/npm/@marmooo/table@0.0.7/+esm";
const el = document.getElementById("kanjiDynamic");
document.getElementById("charsOnly").onclick = (event) => {
  const on = el.classList.toggle("chars-only");
  event.target.textContent = on ? "表で表示" : "字だけ表示";
};
const columns = [...el.querySelectorAll("thead tr:first-child th")].map((th, j) => ({
  id: "c" + j,
  name: th.textContent,
}));
const data = [...el.querySelectorAll("tbody tr")].map((tr) => {
  const row = {};
  [...tr.children].forEach((td, j) => {
    row["c" + j] = td.textContent;
    if (td.innerHTML !== td.textContent) row["h" + j] = td.innerHTML;
  });
  return row;
});
for (const [j, column] of columns.entries()) {
  if (column.name === "No." || column.name === "画数") {
    column.compare = (a, b) => Number(a[column.id]) - Number(b[column.id]);
  }
  column.render = (row, td) => {
    const html = row["h" + j];
    if (html) td.innerHTML = html;
    else td.textContent = row[column.id];
    if (column.name === "漢字") td.className = "hanzi";
  };
}
for (const column of columns) {
  column.datalist = ["画数", "部首", "配当", "ピンイン頭文字", "音読み行"]
    .includes(column.name);
}
const table = new Table({
  wrapCells: true,
  data,
  columns,
  components: {
    columnSearch: { placeholder: "検索" },
  },
});
const resizable = new Resizable(table);
table.options.plugins = [resizable, new Sortable(table, { resizable })];
table.sortState = { columnId: "c0", order: "ascent" };
requestIdleCallback(() => table.render(el), { timeout: 2000 });
</script>`;
}

function sourceNote(table) {
  const file = table.splitFiles
    ? partFile(table, table.parts[0])
    : table.file ?? table.parts[0].file;
  const url = "https://github.com/marmooo/kanji-tables/blob/main/" +
    file.split("/").map(encodeURIComponent).join("/");
  const reading = table.reading === "onkun"
    ? "音訓・画数・部首は当辞書のデータ"
    : "読みと英語の定義は Unihan、画数と部首は当辞書のデータ";
  return `<p class="text-muted small">
  テキストデータは <a href="https://github.com/marmooo/kanji-tables" target="_blank" rel="noopener">marmooo/kanji-tables</a> の
  <a href="${url}" target="_blank" rel="noopener">${file}</a> を利用しています。
  ${reading}によるもので、多音字は代表的な読みのみを示します。
</p>`;
}

const eta = new Eta({ views: "eta" });

// path: ["通用规范汉字表", "一级字"]
function writePage(path, title, description, body) {
  let breadcrumb = "";
  if (path.length === 0) breadcrumb = null;
  const names = ["漢字表", ...path];
  let href = baseURL;
  for (let i = 0; breadcrumb !== null && i < names.length; i++) {
    if (i > 0) href += `/${names[i]}`;
    breadcrumb += i === names.length - 1
      ? `<li class="breadcrumb-item active" aria-current="page">${
        names[i]
      }</li>`
      : `<li class="breadcrumb-item"><a href="${href}/">${names[i]}</a></li>`;
  }
  const html = eta.render("kanji-lists.eta", {
    title,
    description,
    breadcrumb,
    body,
  });
  const dir = join(outDir, ...path);
  Deno.mkdirSync(dir, { recursive: true });
  Deno.writeTextFileSync(join(dir, "index.html"), html);
}

function renderPager(table, loaded, current) {
  const items = loaded.map(({ part }) =>
    part.name === current
      ? `<li class="list-inline-item">${part.name}</li>`
      : `<li class="list-inline-item"><a href="${baseURL}/${table.dir}/${part.name}/">${part.name}</a></li>`
  );
  return `<ul class="list-inline">${items.join("")}</ul>`;
}

const onRows = [
  ["あ行", "あいうえお"],
  ["か行", "かきくけこがぎぐげご"],
  ["さ行", "さしすせそざじずぜぞ"],
  ["た行", "たちつてとだぢづでど"],
  ["な行", "なにぬねの"],
  ["は行", "はひふへほばびぶべぼぱぴぷぺぽ"],
  ["ま行", "まみむめも"],
  ["や行", "やゆよ"],
  ["ら行", "らりるれろ"],
  ["わ行", "わをん"],
];

function splitKey(table, entry) {
  if (table.split === "strokes") {
    const strokes = kanji.get(entry.char)?.strokes;
    return strokes ? `${strokes}画` : "その他";
  }
  if (table.split === "pinyin") {
    const pinyin = unihan.get(entry.char)?.pinyin ?? "";
    const initial = pinyin.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .charAt(0).toUpperCase();
    return /^[A-Z]$/.test(initial) ? initial : "その他";
  }
  // onRow: first on reading, else first kun reading
  const info = kanji.get(entry.char) ?? {};
  const reading = (info.on || info.kun || "").split(" ")[0];
  const kana = reading.replace(
    /[ァ-ヶ]/g,
    (c) => String.fromCharCode(c.charCodeAt(0) - 0x60),
  );
  const row = onRows.find(([, kanaList]) => kanaList.includes(kana.charAt(0)));
  return row ? row[0] : "その他";
}

// Split a single list into parts by stroke count / pinyin initial / on row,
// keeping the original numbering of the table.
function splitTable(table, entries) {
  const groups = new Map();
  entries.forEach((entry, i) => {
    entry.number = i + 1;
    const key = splitKey(table, entry);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  });
  const keys = [...groups.keys()].sort((a, b) => {
    if (a === "その他") return 1;
    if (b === "その他") return -1;
    const na = parseInt(a), nb = parseInt(b);
    if (!isNaN(na) && !isNaN(nb)) return na - nb;
    if (table.split === "onRow") {
      return onRows.findIndex(([name]) => name === a) -
        onRows.findIndex(([name]) => name === b);
    }
    return a < b ? -1 : 1;
  });
  return keys.map((key) => ({
    part: {
      name: key,
      count: groups.get(key).length,
      note: "",
    },
    entries: groups.get(key),
    startNumber: 1,
  }));
}

// load all parts of a table; returns [{ part, entries, startNumber }]
// The file holds every part in order, separated by "# == 区分 ==" lines.
function partFile(table, part) {
  const file = table.file ?? table.parts[0].file;
  return file.replace(/\.txt$/, `_${part.name}.txt`);
}

function loadTable(table) {
  const file = table.file ?? table.parts[0].file;
  if (table.splitFiles) {
    const loaded = [];
    let number = 1;
    for (const part of table.parts) {
      const entries = parseList(
        join(tablesDir, partFile(table, part)),
        part.count,
      );
      loaded.push({
        part,
        entries,
        startNumber: table.continuous ? number : 1,
      });
      number += part.count;
    }
    return loaded;
  }
  const total = table.parts.reduce((sum, part) => sum + part.count, 0);
  const entries = parseList(join(tablesDir, file), total);
  if (table.split) return splitTable(table, entries);
  const loaded = [];
  let offset = 0;
  let number = 1;
  for (const part of table.parts) {
    loaded.push({
      part,
      entries: entries.slice(offset, offset + part.count),
      startNumber: table.continuous ? number : 1,
    });
    offset += part.count;
    number += part.count;
  }
  return loaded;
}

function tableChars(loaded) {
  const chars = new Set();
  for (const { entries } of loaded) {
    for (const entry of entries) chars.add(entry.char);
  }
  return chars;
}

function buildTable(region, table, loaded, overlap) {
  const total = loaded.reduce((sum, { entries }) => sum + entries.length, 0);
  const note = sourceNote(table);
  if (!table.staticChunks && loaded.length === 1 && !loaded[0].part.name) {
    const { entries, startNumber } = loaded[0];
    const body = `<p>${table.lead}（${total}字）</p>${overlap}` +
      renderTable(table, region, entries, startNumber) + note;
    writePage([table.dir], table.title, `${table.title}（${total}字）`, body);
    console.log(`${table.dir}: ${total}`);
    return;
  }
  if (table.staticChunks) {
    const entries = loaded.flatMap(({ entries }) => entries);
    const links = [];
    for (let i = 0; i < entries.length; i += table.staticChunks) {
      const chunk = entries.slice(i, i + table.staticChunks);
      const name = `${i + 1}-${i + chunk.length}`;
      const body = `<p>${table.lead}（${name} / 全${total}字）</p>` +
        renderTable(table, region, chunk, i + 1) + note;
      writePage(
        [table.dir, name],
        `${table.title} ${name}`,
        `${table.title} ${name}（${chunk.length}字）`,
        body,
      );
      links.push(
        `<a class="text-nowrap px-1" href="${baseURL}/${table.dir}/${name}/">${name}</a>`,
      );
    }
    // Lightweight TSV for searching all characters at once, shown chars-only.
    const tsv = entries.map((entry) => {
      const k = kanji.get(entry.char);
      const radical = k ? radicals[Number(k.radicalId)] ?? "" : "";
      const reading = table.reading === "onkun"
        ? (k ? `${k.on} ${k.kun}`.trim() : "")
        : (unihan.get(entry.char)?.pinyin ?? "");
      return [entry.char, k?.strokes ?? "", reading, radical].join("\t");
    }).join("\n");
    Deno.writeTextFileSync(join(outDir, table.dir, "search.tsv"), tsv + "\n");
    const search = `<div class="row g-2 mb-2">
<div class="col-auto"><input id="mjStrokes" class="form-control" type="search" placeholder="画数"></div>
<div class="col-auto"><input id="mjOnkun" class="form-control" type="search" placeholder="${
      table.reading === "onkun" ? "音訓" : "ピンイン"
    }"></div>
<div class="col-auto"><input id="mjRadical" class="form-control" type="search" placeholder="部首"></div>
<div class="col-auto align-self-center" id="mjCount"></div></div>
<div id="mjResult" class="hanzi" style="line-height:1.6;white-space:normal;word-break:break-all"></div>
<script type="module">
const rows = (await (await fetch("search.tsv")).text()).trimEnd().split("\\n")
  .map((line) => line.split("\\t"));
const inputs = ["mjStrokes", "mjOnkun", "mjRadical"].map((id) =>
  document.getElementById(id)
);
const result = document.getElementById("mjResult");
const count = document.getElementById("mjCount");
function update() {
  const [strokes, onkun, radical] = inputs.map((i) => i.value.trim());
  if (!strokes && !onkun && !radical) {
    result.replaceChildren();
    count.textContent = "";
    return;
  }
  const hits = rows.filter((r) =>
    (!strokes || r[1] === strokes) &&
    (!onkun || r[2].includes(onkun)) &&
    (!radical || r[3].includes(radical))
  );
  count.textContent = hits.length + "字";
  result.innerHTML = hits.slice(0, 5000).map((r) =>
    '<a href="/kanji-dict/glyph/?q=' + encodeURIComponent(r[0]) + '">' +
    r[0] + "</a>"
  ).join(" ");
}
for (const input of inputs) input.addEventListener("input", update);
</script>`;
    const body = `<p>${table.lead}（全${total}字）</p>${overlap}` + search +
      `<p>${links.join(" ")}</p>` + note;
    writePage(
      [table.dir],
      table.title,
      `${table.title}の一覧（全${total}字）`,
      body,
    );
    console.log(`${table.dir}: ${total} (static chunks)`);
    return;
  }
  if (table.split || table.dynamic) {
    const entries = loaded.flatMap(({ part, entries }) =>
      entries.map((entry) => ({ ...entry, partName: part.name }))
    );
    const body = `<p>${table.lead}（全${total}字）</p>${overlap}` +
      renderDynamicTable(table, region, entries) + note;
    writePage([table.dir], table.title, `${table.title}（全${total}字）`, body);
    console.log(`${table.dir}: ${total} (dynamic)`);
    return;
  }
  const links = [];
  for (const { part, entries, startNumber } of loaded) {
    const title = `${table.title} ${part.name}`;
    const count = `${entries.length}字`;
    const partNote = part.note ? `${part.note}（${count}）` : count;
    const body = renderPager(table, loaded, part.name) + `<p>${partNote}</p>` +
      renderTable(table, region, entries, startNumber) + note;
    writePage([table.dir, part.name], title, `${title}（${count}）`, body);
    links.push(
      `<tr><td class="text-nowrap fw-bold"><a href="${baseURL}/${table.dir}/${part.name}/">${part.name}</a></td><td class="text-nowrap">${count}</td>${
        part.note ? `<td>${part.note}</td>` : ""
      }</tr>`,
    );
    console.log(`${table.dir}/${part.name}: ${entries.length}`);
  }
  const hasNote = loaded.some(({ part }) => part.note);
  const body = `<p>${table.lead}（全${total}字）</p>${overlap}` +
    `<div class="table-responsive"><table class="table table-striped table-hover align-middle"><thead><tr><th>区分</th><th>字数</th>${
      hasNote ? "<th>説明</th>" : ""
    }</tr></thead><tbody>${links.join("\n")}</tbody></table></div>` + note;
  writePage(
    [table.dir],
    table.title,
    `${table.title}の一覧（全${total}字）`,
    body,
  );
}

const groups = [
  { name: "中国", regions: ["中国"] },
  { name: "台湾", regions: ["台湾"] },
  { name: "日本", regions: ["日本"] },
  { name: "文字コード", regions: ["文字コード"] },
  { name: "その他", regions: ["香港", "韓国", "シンガポール", "中日韓共通"] },
];

function groupTables(allTables, group) {
  return allTables
    .filter((t) => group.regions.includes(t.region.name))
    .sort((a, b) => (a.table.year ?? 9999) - (b.table.year ?? 9999));
}

const flags = {
  "中国": "🇨🇳",
  "台湾": "🇹🇼",
  "日本": "🇯🇵",
  "香港": "🇭🇰",
  "韓国": "🇰🇷",
  "シンガポール": "🇸🇬",
  "中日韓共通": "🌏",
  "文字コード": "💻",
  "その他": "🌏",
};

function tableRow(info) {
  const { table, total, japanCommon, chinaCommon, taiwanCommon } = info;
  const loadedParts = info.loaded.filter(({ part }) => part.name);
  const parts = table.split || table.dynamic || table.staticChunks
    ? ""
    : loadedParts.length > 12
    ? `${loadedParts.length}区分`
    : loadedParts.map(({ part, entries }) =>
      `<a class="text-nowrap" href="${baseURL}/${table.dir}/${part.name}/">${part.name}</a>` +
      `<span class="text-muted">（${entries.length}字${
        part.note ? `・${part.note}` : ""
      }）</span>`
    ).join(" ");
  return `<tr>
<td class="text-nowrap fw-bold"><a href="${baseURL}/${table.dir}/">${table.title}</a></td>
<td class="text-nowrap">${table.year ?? "—"}</td>
<td class="text-nowrap">${total}字</td>
<td>${table.lead}${parts ? `<div class="mt-1">区分: ${parts}</div>` : ""}</td>
<td class="text-nowrap">${japanCommon}字</td>
<td class="text-nowrap">${chinaCommon}字</td>
<td class="text-nowrap">${taiwanCommon}字</td>
</tr>
`;
}

function buildHub(allTables) {
  let body = `<p class="lead">各国・地域の公式の漢字表の一覧です。</p>
`;
  for (const group of groups) {
    const tables = groupTables(allTables, group);
    body += `<h2 class="h4 mt-4">${
      flags[group.name]
    } <a href="${baseURL}/${group.name}/">${group.name}</a> <span class="badge text-bg-secondary">${tables.length}表</span></h2>\n`;
    body += `<div class="table-responsive">
<table class="table table-striped table-hover align-middle">
<thead><tr><th>漢字表</th><th>策定年度</th><th>字数</th><th>説明</th></tr></thead>
<tbody>
`;
    for (const info of tables) {
      body +=
        `<tr><td class="text-nowrap fw-bold"><a href="${baseURL}/${info.table.dir}/">${info.table.title}</a></td><td class="text-nowrap">${
          info.table.year ?? "—"
        }</td><td class="text-nowrap">${info.total}字</td><td>${info.table.short}</td></tr>\n`;
    }
    body += `</tbody></table></div>\n`;
    let groupBody = "";
    let lastRegion = "";
    let open = false;
    for (const info of tables) {
      if (group.regions.length > 1 && info.region.name !== lastRegion) {
        if (open) {
          groupBody += `</tbody></table></div>
`;
        }
        groupBody += `<h2 class="h4 mt-4">${
          flags[info.region.name] ?? ""
        } ${info.region.name}</h2>
`;
        lastRegion = info.region.name;
        open = false;
      }
      if (!open) {
        groupBody += `<div class="table-responsive">
<table class="table table-striped table-hover align-middle">
<thead><tr><th>漢字表</th><th>策定年度</th><th>字数</th><th>説明</th><th>日本常用と共通</th><th>中国一级と共通</th><th>台湾常用と共通</th></tr></thead>
<tbody>
`;
        open = true;
      }
      groupBody += tableRow(info);
    }
    if (open) {
      groupBody += `</tbody></table></div>
`;
    }
    writePage(
      [group.name],
      `${group.name}の漢字表`,
      `${group.name}の漢字表の一覧（${tables.length}表）`,
      groupBody,
    );
  }
  body += `<p class="text-muted small">
  テキストデータは、公式文書から集めた <a href="https://github.com/marmooo/kanji-tables" target="_blank" rel="noopener">marmooo/kanji-tables</a> を利用しています。
  香港《小學學習字詞表》3171字は、公式の段階別一覧が取得できていないため未収録です。
</p>`;
  writePage(
    [],
    "漢字表",
    "中国・台湾・日本などの公式の漢字表の一覧",
    body,
  );
}

// outDir contains only generated files
try {
  try {
    Deno.removeSync(outDir, { recursive: true });
  } catch {
    // not generated yet
  }
} catch (error) {
  if (!(error instanceof Deno.errors.NotFound)) throw error;
}

const allTables = [];
for (const region of regions) {
  for (const table of region.tables) {
    allTables.push({ region, table, loaded: loadTable(table) });
  }
}
const charsOf = (dir) =>
  tableChars(allTables.find((t) => t.table.dir === dir).loaded);
const japanCommon = charsOf("常用漢字表");
const taiwanCommon = charsOf("常用國字標準字體表");
// 义务教育常用字表 must be the same set as 通用规范汉字表一级字
const level1 = tableChars([allTables[0].loaded[0]]);
const chinaCommon = level1;
const curriculum = charsOf("义务教育常用字表");
if (
  level1.size !== curriculum.size ||
  ![...level1].every((char) => curriculum.has(char))
) {
  throw new Error("义务教育常用字表 does not match 通用规范汉字表一级字");
}

try {
  Deno.removeSync(outDir, { recursive: true });
} catch {
  // not generated yet
}
for (const info of allTables) {
  const { region, table, loaded } = info;
  const chars = tableChars(loaded);
  info.total = loaded.reduce((sum, { entries }) => sum + entries.length, 0);
  info.japanCommon = [...chars].filter((char) => japanCommon.has(char)).length;
  info.chinaCommon = [...chars].filter((char) => chinaCommon.has(char)).length;
  info.taiwanCommon = [...chars].filter((char) =>
    taiwanCommon.has(char)
  ).length;
  const overlap =
    `<p class="text-muted">日本の常用漢字表と共通する字は ${info.japanCommon}字、` +
    `中国の通用规范汉字表一级字と共通する字は ${info.chinaCommon}字、` +
    `台湾の常用國字標準字體表と共通する字は ${info.taiwanCommon}字です。</p>`;
  buildTable(region, table, loaded, overlap);
}
buildHub(allTables);
console.log(`Done: ${outDir}`);
