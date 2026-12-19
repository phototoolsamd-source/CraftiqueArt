#!/bin/bash
# Craftique One-Click 300 DPI Layered PSD Builder for Mac
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR" || exit 1

echo "============================================================"
echo "      🖼️  CRAFTIQUE 300 DPI LAYERED PSD BUILDER (MAC)       "
echo "============================================================"
echo ""

if [ ! -d "node_modules" ]; then
  echo "📦 First-time setup: Installing ag-psd & sharp..."
  npm install
  echo ""
fi

ORDER_DIR="$1"
if [ -z "$ORDER_DIR" ]; then
  echo "👉 Drag & Drop your downloaded Google Drive Order Folder here, then press Enter:"
  read -r ORDER_DIR
fi

# Strip surrounding quotes / escaped spaces from Finder drag-and-drop
ORDER_DIR=$(eval echo "$ORDER_DIR")

if [ ! -d "$ORDER_DIR" ]; then
  echo "❌ Folder not found: $ORDER_DIR"
  exit 1
fi

node build-psd.js "$ORDER_DIR"
echo ""
echo "🎉 Done! Opening folder in Finder..."
open "$ORDER_DIR"
