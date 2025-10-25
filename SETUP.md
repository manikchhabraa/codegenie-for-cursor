# Quick Setup Guide

## 🚀 Quick Start (5 minutes)

### Step 1: Install Cursor Extension

```bash
cd ~/cursor-visual-editor-extension
npm install
npm run compile
```

Then in Cursor:
1. Press `Cmd+Shift+P`
2. Type "Developer: Install Extension from Location"
3. Select this folder
4. Check bottom status bar - you should see "Visual Editor Server Running"

### Step 2: Install Chrome Extension

1. Open Chrome → `chrome://extensions/`
2. Enable "Developer mode" (top right toggle)
3. Click "Load unpacked"
4. Select the `chrome-extension` folder inside this project
5. Pin the extension (puzzle icon → pin)

### Step 3: Create Icons (Optional but Recommended)

The Chrome extension needs icon files. You can:

**Option A: Use the SVG (quick)**
- The extension will work with just the SVG

**Option B: Generate PNGs (better)**
```bash
# If you have ImageMagick installed:
cd chrome-extension
convert icon.svg -resize 16x16 icon16.png
convert icon.svg -resize 48x48 icon48.png
convert icon.svg -resize 128x128 icon128.png
cp icon48.png icon48-active.png
```

Or use any online SVG to PNG converter with the `icon.svg` file.

### Step 4: Test It!

1. Start your dev server (e.g., `npm run dev` in your project)
2. Open `http://localhost:3000` in Chrome
3. Click the extension icon (or press `Alt+Shift+C`)
4. Click any element on the page
5. Type "Make this element bigger" and hit Send
6. Check Cursor - you should see the request in Composer!

## 🔧 Troubleshooting

### Cursor Extension Not Starting

Check Cursor's Developer Tools:
1. Help → Toggle Developer Tools
2. Look for "CodeGenie for Cursor" logs
3. Common issue: Port 9876 already in use
   - Change port in Cursor settings: `Cmd+,` → Search "Visual Editor"

### Chrome Extension Not Connecting

1. Visit `http://localhost:9876/health` in browser
   - Should see: `{"status":"ok","message":"CodeGenie for Cursor Bridge is running"}`
   - If not, restart Cursor extension
2. Check port matches in both extensions
3. Disable other extensions that might interfere

### No Elements Highlighting

1. Make sure you're on a localhost URL
2. Extension only works on `http://localhost` or `http://127.0.0.1`
3. Try refreshing the page
4. Check browser console for errors

## 📝 Verify Installation

### Cursor Extension Working?
```bash
curl http://localhost:9876/health
# Should return: {"status":"ok",...}
```

### Chrome Extension Working?
1. Open DevTools on your localhost page
2. Console should show: "CodeGenie for Cursor enabled..."
3. Elements should highlight when you hover

## 🎯 What to Expect

**When you click an element:**
- ✅ Blue highlight appears
- ✅ Dialog pops up
- ✅ You type instruction
- ✅ Click "Send to Cursor"
- ✅ Cursor Composer opens with context
- ✅ Edit is ready to apply

**Context included:**
- Element type and CSS selector
- Current styles
- React component name (if detected)
- File path (if detectable)
- Your instruction

## 🔥 Pro Tips

1. **Use descriptive instructions**: Instead of "change color", say "change background color to blue"
2. **Auto-submit**: Leave checked to skip the Composer confirmation
3. **Keyboard shortcut**: Use `Cmd+Enter` to submit from dialog
4. **Component detection**: Works best with React apps (detects component names)

## 📦 Distribution

### Package Cursor Extension
```bash
npm run package
# Creates .vsix file you can share
```

### Package Chrome Extension
1. In Chrome: Extensions → Pack extension
2. Select `chrome-extension` folder
3. Creates `.crx` file

## 🆘 Need Help?

- Check the main [README.md](./README.md) for detailed docs
- Open an issue on GitHub
- Check Cursor/Chrome console for errors

---

**Ready to code visually!** 🎨✨

