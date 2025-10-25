#!/bin/bash

echo "📦 Creating CodeGenie Distribution Package..."
echo "=============================================="
echo ""

# Get the directory where this script is located
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
DIST_DIR="$DIR/CodeGenie-Distribution"

# Get version from package.json
VERSION=$(node -p "require('./package.json').version")

# Remove old distribution if exists
if [ -d "$DIST_DIR" ]; then
    echo "🗑️  Removing old distribution..."
    rm -rf "$DIST_DIR"
fi

# Create distribution directory
echo "📁 Creating distribution folder..."
mkdir -p "$DIST_DIR"

# Copy VSIX file
echo "📦 Copying Cursor extension (VSIX) v$VERSION..."
if [ ! -f "$DIR/codegenie-for-cursor-$VERSION.vsix" ]; then
    echo "❌ Error: codegenie-for-cursor-$VERSION.vsix not found!"
    echo "   Run 'npm run package' first to create the VSIX file"
    exit 1
fi
cp "$DIR/codegenie-for-cursor-$VERSION.vsix" "$DIST_DIR/codegenie-for-cursor.vsix"

# Copy Chrome extension folder
echo "🌐 Copying Chrome extension..."
cp -r "$DIR/chrome-extension" "$DIST_DIR/chrome-extension"

# Copy installation guide
echo "📖 Copying installation guide..."
cp "$DIR/INSTALL.md" "$DIST_DIR/INSTALL.md"

# Create a quick README
echo "📝 Creating README..."
cat > "$DIST_DIR/README.md" << 'EOF'
# CodeGenie for Cursor

**Your wish is my command!** ✨

Click any element on your website and describe changes - watch them happen in Cursor AI automatically.

## 🚀 Quick Start

**Open `INSTALL.md` for complete installation instructions.**

### Quick Install:
1. Drag `codegenie-for-cursor.vsix` into Cursor
2. Load `chrome-extension` folder in Chrome
3. Add your website URLs to whitelist
4. Start editing!

## ✨ Features

- 🎯 **Edit Mode** - Click elements to modify them
- 🎨 **Design Mode** - Visual controls for styling
- 💬 **Chat Mode** - General AI tasks
- ⌨️ **Keyboard Shortcuts** - Alt+Shift+C, ESC
- 🔐 **Whitelist Protection** - Only works where you want

## 📖 Full Documentation

See `INSTALL.md` for detailed installation and usage instructions.

---

**No coding required - just install and start editing!** 🚀
EOF

# Create a version info file
echo "ℹ️  Creating version info..."
cat > "$DIST_DIR/VERSION.txt" << EOF
CodeGenie for Cursor
Version: $VERSION
Build Date: $(date +"%Y-%m-%d %H:%M:%S")
Package Created: $(date +"%Y-%m-%d")

Components:
- Cursor Extension (VSIX): codegenie-for-cursor.vsix (v$VERSION)
- Chrome Extension: chrome-extension/

Installation:
See INSTALL.md for detailed instructions
EOF

# Create a simple checklist
cat > "$DIST_DIR/INSTALLATION-CHECKLIST.txt" << 'EOF'
📋 Installation Checklist
=========================

Step 1: Install Cursor Extension
□ Open Cursor
□ Drag codegenie-for-cursor.vsix into Cursor window
□ Click "Install" when prompted
□ Verify: See "CodeGenie server started" notification

Step 2: Install Chrome Extension  
□ Open Chrome
□ Go to chrome://extensions/
□ Enable "Developer mode" (top-right toggle)
□ Click "Load unpacked"
□ Select the chrome-extension folder
□ Verify: Extension icon appears in toolbar

Step 3: Configure
□ Click CodeGenie icon in Chrome toolbar
□ Add your website URLs to whitelist
□ Toggle "Edit Mode" to ON
□ Go to your website
□ Verify: Floating panel appears in bottom-right

Step 4: Test
□ Press Alt+Shift+C or click "Edit" button
□ Hover over any element (should highlight)
□ Click element
□ Type a change request
□ Click "Send to Cursor"
□ Verify: Cursor Composer opens with your request

✅ All Done!
You're ready to start editing visually!

Need help? See INSTALL.md for troubleshooting.
EOF

echo ""
echo "✅ Distribution package created!"
echo ""
echo "📂 Location:"
echo "   $DIST_DIR"
echo ""
echo "📦 Contents:"
ls -lh "$DIST_DIR"
echo ""

# Ask if user wants to create a ZIP
read -p "📦 Create ZIP file for easy sharing? (y/n): " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    ZIP_NAME="CodeGenie-for-Cursor-v$VERSION.zip"
    echo "🗜️  Creating ZIP file: $ZIP_NAME..."
    cd "$DIR"
    zip -r "$ZIP_NAME" "CodeGenie-Distribution" -x "*.DS_Store" > /dev/null 2>&1
    
    if [ -f "$ZIP_NAME" ]; then
        ZIP_SIZE=$(du -h "$ZIP_NAME" | cut -f1)
        echo ""
        echo "✅ ZIP file created!"
        echo "   📦 $DIR/$ZIP_NAME"
        echo "   📊 Size: $ZIP_SIZE"
        echo ""
        echo "🎁 Share this file with your peers:"
        echo "   - Send via email, Slack, or file sharing"
        echo "   - They just need to unzip and follow INSTALL.md"
        echo "   - No technical setup required!"
    else
        echo "❌ Failed to create ZIP file"
    fi
else
    echo "⏭️  Skipped ZIP creation"
fi

echo ""
echo "🎉 Distribution Package Ready!"
echo ""
echo "📤 To Share With Your Team:"
echo "   1. Share the entire 'CodeGenie-Distribution' folder"
echo "      OR"
echo "   2. Share the ZIP file (if created)"
echo ""
echo "📋 Your peers should:"
echo "   1. Unzip (if you shared ZIP)"
echo "   2. Open INSTALL.md"
echo "   3. Follow the 3 simple steps"
echo "   4. Start editing!"
echo ""
echo "✨ No scripts, no terminal, no coding required!"
echo ""





