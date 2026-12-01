#!/usr/bin/env bash
# 월별 프로모(캠페인) 화면 보관·복원 도구.  사용법은 promo-archive/README.md
#   저장:  scripts/promo-archive.sh save 2026-12_winter-ban "2028 겨울방학 사관반 모집"
#   목록:  scripts/promo-archive.sh list
#   비교:  scripts/promo-archive.sh diff 2026-12_winter-ban
#   복원:  scripts/promo-archive.sh restore 2026-12_winter-ban
# 복원은 파일을 덮어쓸 뿐 커밋하지 않는다. 연도·회차 문구는 README 체크리스트대로 고친 뒤 커밋한다.
set -euo pipefail
cd "$(dirname "$0")/.."
ARCH=promo-archive

# 달마다 바뀌는 파일들 — 캠페인 페이지가 늘면 여기에 추가한다
FILES=(
  app/page.tsx
  app/design-system.css
  app/promo/page.tsx
  app/promo/promo-tabs.tsx
  app/promo/promo.css
  app/promo/start/page.tsx
  app/promo/ban/page.tsx
  app/promo/ban/ban.css
  app/promo/winter/page.tsx
  app/promo/winter/winter.css
  app/mock/tsagwan/page.tsx
  lib/sakwan/mock-products.ts
  app/sitemap.ts
)

cmd=${1:-list}; name=${2:-}
case "$cmd" in
  save)
    [ -n "$name" ] || { echo "이름이 필요합니다 (예: 2026-12_winter-ban)"; exit 1; }
    dest="$ARCH/$name"; [ -e "$dest" ] && { echo "$dest 이미 있음 — 다른 이름을 쓰세요"; exit 1; }
    mkdir -p "$dest/files"
    for f in "${FILES[@]}"; do [ -f "$f" ] && { mkdir -p "$dest/files/$(dirname "$f")"; cp "$f" "$dest/files/$f"; }; done
    {
      echo "# $name"; echo; echo "- 설명: ${3:-}"; echo "- 저장일: $(date +%F)"
      echo "- 기준 커밋: $(git rev-parse --short HEAD 2>/dev/null || echo '?')"; echo; echo "## 들어 있는 파일"
      (cd "$dest/files" && find . -type f | sort | sed 's|^\./|- |')
    } > "$dest/SNAPSHOT.md"
    echo "저장됨: $dest  (SNAPSHOT.md 아래에 '복원 시 고칠 것'을 적어 두세요)";;
  list)
    for d in "$ARCH"/*/; do [ -f "$d/SNAPSHOT.md" ] && printf '%-28s %s\n' "$(basename "$d")" "$(grep -m1 '^- 설명:' "$d/SNAPSHOT.md" | sed 's/^- 설명: //')"; done;;
  diff)
    [ -d "$ARCH/$name/files" ] || { echo "없는 스냅샷: $name"; exit 1; }
    (cd "$ARCH/$name/files" && find . -type f | sed 's|^\./||') | while read -r f; do
      if [ -f "$f" ]; then diff -q "$ARCH/$name/files/$f" "$f" >/dev/null || echo "바뀜  $f"; else echo "없음  $f (복원 시 새로 생김)"; fi
    done;;
  restore)
    [ -d "$ARCH/$name/files" ] || { echo "없는 스냅샷: $name"; exit 1; }
    (cd "$ARCH/$name/files" && find . -type f | sed 's|^\./||') | while read -r f; do mkdir -p "$(dirname "$f")"; cp "$ARCH/$name/files/$f" "$f"; echo "복원  $f"; done
    echo; echo "커밋 전에 $ARCH/$name/SNAPSHOT.md 의 '복원 시 고칠 것'과 README 체크리스트를 확인하세요.";;
  *) echo "save | list | diff | restore"; exit 1;;
esac
