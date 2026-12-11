#!/usr/bin/env bash
# Gera brandbook/brandbook-liveidea.pdf com a última versão do design system (main).
#   bash brandbook/build.sh            # PDF
#   bash brandbook/build.sh --png DIR  # PDF + PNG de cada página para revisão
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"

eval "$(bash "$ROOT/.claude/skills/id-liveidea/scripts/sync_ds.sh" | grep -E '^DS_[A-Z_]+=')"
echo "Design system LIVEIDEA v$DS_VERSION (main @ $DS_COMMIT)"

# React 18 (UMD) direto do npm, numa pasta temporária.
REACT_DIR="${REACT_DIR:-${TMPDIR:-/tmp}/liveidea-react-18.3.1}"
if [ ! -f "$REACT_DIR/react-dom/umd/react-dom.production.min.js" ]; then
  mkdir -p "$REACT_DIR" && (cd "$REACT_DIR" && npm pack react@18.3.1 react-dom@18.3.1 >/dev/null 2>&1 \
    && tar xzf react-18.3.1.tgz && mv package react && tar xzf react-dom-18.3.1.tgz && mv package react-dom)
fi

node "$HERE/build.js" --kit "$DS_KIT" --react "$REACT_DIR" --out "$HERE/brandbook-liveidea.pdf" "$@"
