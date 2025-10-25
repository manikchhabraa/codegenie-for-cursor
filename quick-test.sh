#!/bin/bash

echo "🚀 CodeGenie for Cursor - Quick Test Setup"
echo "=========================================="
echo ""

# Get the directory where this script is located
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "📦 Extension Package:"
echo "   $DIR/codegenie-for-cursor-1.0.0.vsix"
echo ""

echo "🎯 Quick Install Command:"
echo "   cursor --install-extension \"$DIR/codegenie-for-cursor-1.0.0.vsix\""
echo ""

echo "🌐 Or install manually:"
echo "   1. Open Cursor"
echo "   2. Cmd+Shift+P → 'Extensions: Install from VSIX'"
echo "   3. Select: codegenie-for-cursor-1.0.0.vsix"
echo ""

echo "🧪 Start Demo Server:"
echo "   cd \"$DIR\""
echo "   node serve-demo.js"
echo ""

echo "🔧 Chrome Extension Location:"
echo "   $DIR/chrome-extension"
echo ""

echo "📖 Full Testing Guide:"
echo "   $DIR/TESTING-GUIDE.md"
echo ""

# Ask if user wants to install now
read -p "🚀 Install extension in Cursor now? (y/n): " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📦 Installing extension..."
    cursor --install-extension "$DIR/codegenie-for-cursor-1.0.0.vsix"
    echo ""
    echo "✅ Installation command executed!"
    echo "   Check Cursor for installation status"
else
    echo "⏭️  Skipped installation"
fi

echo ""
read -p "🌐 Start demo server? (y/n): " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🌐 Starting demo server on http://localhost:8000..."
    echo "   Press Ctrl+C to stop"
    echo ""
    cd "$DIR"
    node serve-demo.js
else
    echo "⏭️  Skipped demo server"
    echo ""
    echo "✨ You're all set! Follow TESTING-GUIDE.md for next steps."
fi



