#!/bin/bash
set -e
clone() {
  [ -d "$2" ] || git clone --depth 1 "https://github.com/$1.git" "$2"
}
clone KanjiVG/kanjivg kanjivg
clone marmooo/graded-vocab-ja graded-vocab-ja
clone marmooo/graded-idioms-ja graded-idioms-ja
clone marmooo/onkun onkun
clone yi-bai/ids ids
clone marmooo/cjkvi-variants cjkvi-variants
clone marmooo/kanji-tables kanji-tables
bash install-unihan.sh
bash install-fonts.sh
