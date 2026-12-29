mkdir -p docs
deno task kanji-lists-html
deno task cn-html
deno task grade-html
deno task onkun-html
deno task radical-html
deno task strokes-html
deno task unicode-html
deno task variants-html
deno task ivd-html
cp -r src/* docs
drop-inline-css -d src/小1/一/index.html > inline.css
drop-inline-css -r src -o docs -c inline.css
drop-inline-css -d src/部首/一部/index.html > inline.css
drop-inline-css -r src/部首 -o docs/部首 -c inline.css
drop-inline-css -d src/画数/1画/index.html > inline.css
drop-inline-css -r src/画数 -o docs/画数 -c inline.css
drop-inline-css -d src/音訓/あ/index.html > inline.css
drop-inline-css -r src/音訓 -o docs/音訓 -c inline.css
drop-inline-css -d src/unicode/URO1/index.html > inline.css
drop-inline-css -r src/unicode -o docs/unicode -c inline.css
drop-inline-css -d src/variants/URO1/index.html > inline.css
drop-inline-css -r src/variants -o docs/variants -c inline.css
drop-inline-css -d src/ivd/URO1/index.html > inline.css
drop-inline-css -r src/ivd -o docs/ivd -c inline.css
drop-inline-css -d src/拼音/a/index.html > inline.css
drop-inline-css -r src/拼音 -o docs/拼音 -c inline.css
drop-inline-css -d src/部首201/人/index.html > inline.css
drop-inline-css -r src/部首201 -o docs/部首201 -c inline.css
drop-inline-css src/index.html -o docs/index.html
drop-inline-css src/glyph/index.html -o docs/glyph/index.html
drop-inline-css src/ids/index.html -o docs/ids/index.html
drop-inline-css -d src/漢字表/通用规范汉字表/一级字/index.html > inline.css
drop-inline-css -r src/漢字表 -o docs/漢字表 -c inline.css
rm inline.css
deno run -A bundle.js ./src/index.js > docs/index.js
minify -r docs -o .
