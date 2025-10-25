# ⚡ Quick Start - 2 Minutes to Visual Editing

## 🏃‍♂️ Super Fast Setup

### Step 1: Install (30 seconds)
```bash
cd ~/cursor-visual-editor-extension
./setup.sh
```

### Step 2: Load in Cursor (30 seconds)
1. Press `Cmd+Shift+P`
2. Type "Install Extension"
3. Select this folder ✅

### Step 3: Load in Chrome (30 seconds)
1. Go to `chrome://extensions/`
2. Toggle "Developer mode" ON
3. Click "Load unpacked"
4. Select the `chrome-extension` folder ✅

### Step 4: Test (30 seconds)
```bash
node serve-demo.js
```
Open http://localhost:3000 in Chrome → Click extension icon → Click any element!

---

## 🎯 Usage (3 clicks)

1. **Click** extension icon (or press `Alt+Shift+C`)
2. **Click** any element on page
3. **Type** instruction → **Click** "Send to Cursor"

Done! Cursor opens with full context.

---

## ✅ Verify It's Working

### Check #1: Cursor Extension
```bash
curl http://localhost:9876/health
# Should see: {"status":"ok"...}
```

### Check #2: Chrome Extension
- Open localhost page
- Extension icon should be clickable
- Popup should show "✓ Connected to Cursor"

### Check #3: Full Flow
1. Open demo: `node serve-demo.js`
2. Visit http://localhost:3000
3. Activate extension
4. Click the blue banner
5. Type: "Change background to red"
6. Check Cursor - should see request!

---

## 🆘 Problems?

### "Port 9876 in use"
```bash
# Kill the process
lsof -ti:9876 | xargs kill -9

# Or change port in Cursor settings
Cmd+, → Search "Visual Editor" → Change port
```

### "Not connected" in Chrome
1. Restart Cursor
2. Check `http://localhost:9876/health` works
3. Match port in both extensions

### Elements not highlighting
1. Refresh page
2. Make sure URL starts with `http://localhost`
3. Check browser console for errors

---

## 🎮 Keyboard Shortcuts

- `Alt+Shift+C` - Toggle editor mode
- `Cmd+Enter` / `Ctrl+Enter` - Submit edit (in dialog)
- `Esc` - Close dialog

---

## 💡 Example Instructions

**Good examples:**
- "Change this button to blue"
- "Make the text bigger and bold"
- "Add 20px padding around this card"
- "Change 'Submit' to 'Send Message'"
- "Make this a flex container"

**What gets sent to Cursor:**
```
Element Context:
- Tag: button
- Class: submit-btn
- Text: "Submit"
- Styles: { backgroundColor: "red", fontSize: "14px" }

Change this button to blue
```

---

## 📖 Full Docs

- **Complete guide**: [README.md](./README.md)
- **Setup details**: [SETUP.md](./SETUP.md)
- **Project info**: [PROJECT-SUMMARY.md](./PROJECT-SUMMARY.md)

---

**Questions?** Check the README or open an issue!

**Working?** Start editing your real project! 🎨✨

