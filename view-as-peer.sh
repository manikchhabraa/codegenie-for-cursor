#!/bin/bash

echo "👀 Viewing as your peer would see it..."
echo "========================================"
echo ""

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "📁 Opening distribution folder..."
open "$DIR/CodeGenie-Distribution"

echo ""
echo "📖 Opening INSTALL.md in preview..."
sleep 1
open "$DIR/CodeGenie-Distribution/INSTALL.md"

echo ""
echo "✨ This is what your peers will see!"
echo ""
echo "They should:"
echo "  1. Read INSTALL.md (now open)"
echo "  2. Drag codegenie-for-cursor.vsix to Cursor"
echo "  3. Load chrome-extension folder in Chrome"
echo "  4. Add URLs and start using!"
echo ""
echo "📦 To share, send them:"
echo "   CodeGenie-for-Cursor-v1.0.0.zip"
echo ""





