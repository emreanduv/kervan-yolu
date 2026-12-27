#!/bin/bash
# Derleme iş akışlarının sürüm adı. Elle yazılan varsa o, yoksa www/index.html içindeki VERSION (oyuncunun gördüğü sürüm).
# Eskiden iş akışlarında sabit yazıyordu ve geride kalıyordu (1.3.36, oyun 1.3.38). Kullanım: bash araclar/surum.sh [sürüm]
set -euo pipefail
cd "$(dirname "$0")/.."
S="${1:-}"; [ -n "$S" ] || S=$(sed -n "s/^const VERSION='\([^']*\)'.*/\1/p" www/index.html | head -1)
[[ "$S" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Sürüm okunamadı: '$S'" >&2; exit 1; }
echo "$S"
