# 🎁 CodeGenie for Cursor - Easy Installation

**No coding required! Just follow these simple steps.**

---

## 📦 What You Need

You should have received a folder called **`CodeGenie-for-Cursor`** with these files:
```
CodeGenie-for-Cursor/
├── codegenie-for-cursor.vsix          ← Cursor extension
├── chrome-extension/                   ← Chrome extension folder
│   ├── manifest.json
│   ├── content.js
│   ├── background.js
│   ├── popup.html
│   └── ... (other files)
└── INSTALL.md                          ← This file
```

---

## 🚀 Installation (3 Steps)

### **Step 1: Install Cursor Extension** ⚡

**Option A: Drag & Drop (Easiest)**
1. Open **Cursor** application
2. Drag the file `codegenie-for-cursor.vsix` into Cursor window
3. Click **"Install"** when prompted
4. Done! ✅

**Option B: Install via Menu**
1. Open **Cursor**
2. Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
3. Type: **"Install from VSIX"**
4. Select the file: `codegenie-for-cursor.vsix`
5. Click **"Install"**
6. Done! ✅

**Verify Installation:**
- You should see a notification: "CodeGenie server started on port 9876"
- Extensions panel (`Cmd+Shift+X`) should show **"CodeGenie for Cursor"**

---

### **Step 2: Install Chrome Extension** 🌐

1. Open **Google Chrome**

2. Go to: `chrome://extensions/`
   - Just paste this in the address bar and press Enter

3. Enable **"Developer mode"**
   - Look for the toggle switch in the **top-right corner**
   - Turn it **ON**

4. Click **"Load unpacked"** button
   - It appears after you enable Developer mode

5. Select the **`chrome-extension`** folder
   - Navigate to where you saved CodeGenie-for-Cursor
   - Select the `chrome-extension` folder
   - Click **"Select"** or **"Open"**

6. Done! ✅
   - Extension icon appears in Chrome toolbar
   - You might need to pin it (click the puzzle icon → pin CodeGenie)

---

### **Step 3: Configure & Start Using** 🎯

1. **Click the CodeGenie icon** in Chrome toolbar

2. **Add your website(s) to whitelist:**
   - In the "Allowed URLs" section
   - Type your website URL (e.g., `http://localhost:3000`)
   - Click **"Add URL"**
   - Common URLs to add:
     - `http://localhost:3000`
     - `http://localhost:8000`
     - `http://127.0.0.1:3000`
     - Your production/staging URLs

3. **Enable Edit Mode:**
   - Toggle the **"Edit Mode"** switch to **ON**
   - Should show a green checkmark

4. **Go to your website** in Chrome
   - You should see a floating panel in the bottom-right corner
   - Hover over it to see the buttons

5. **Start editing!** ✨
   - Click any element on your page
   - Describe what you want to change
   - Magic happens in Cursor! 🪄

---

## 🎯 Quick Usage Guide

### **Edit Mode** (Click elements to modify)
1. Press `Alt+Shift+C` or click **"Edit"** button
2. Hover over any element (it will highlight)
3. Click the element
4. Type what you want to change
5. Click **"Send to Cursor"**
6. Cursor opens and applies your changes automatically!

### **Design Mode** (Visual controls)
1. Click **"Design"** button in floating panel
2. Click any element
3. Use the visual controls to adjust:
   - Colors, fonts, spacing
   - Borders, shadows, opacity
   - Layout and sizing
4. Click **"Apply to Cursor"** when done

### **Chat Mode** (General AI tasks)
1. Click **"Chat"** button (purple)
2. Ask anything (no element selection needed)
3. Examples:
   - "Create a contact form"
   - "Add dark mode"
   - "Optimize the images"

### **Keyboard Shortcuts**
- `Alt+Shift+C` - Toggle Edit Mode
- `ESC` - Close dialogs / Turn off modes

---

## ✅ Verify Everything Works

### **Check Cursor Extension:**
1. Open Cursor
2. Press `Cmd+Shift+U` (Output panel)
3. Select "CodeGenie for Cursor" from dropdown
4. Should see: "CodeGenie server listening on http://localhost:9876"

### **Check Chrome Extension:**
1. Go to `chrome://extensions/`
2. CodeGenie should show as **enabled**
3. No errors should be displayed

### **Test It:**
1. Go to a whitelisted website
2. Floating panel should appear (bottom-right)
3. Hover → Panel expands
4. Click "Edit" → Elements should highlight when you hover

---

## 🐛 Troubleshooting

### **"Extension not appearing on my website"**
- Make sure you added the URL to whitelist
- Whitelist must match exactly (including `http://` or `https://`)
- Try refreshing the page after adding to whitelist

### **"Floating panel not showing"**
- Check if extension is enabled: `chrome://extensions/`
- Make sure site is in whitelist
- Try reloading the page
- Check browser console (F12) for errors

### **"Not connecting to Cursor"**
- Make sure Cursor is running
- Check if server started (see Output panel in Cursor)
- Port 9876 should be available
- Try restarting Cursor

### **"Can't install VSIX file"**
- Make sure you have Cursor (not VS Code)
- Try the drag & drop method
- Or use Command Palette: `Cmd+Shift+P` → "Install from VSIX"

### **"Chrome extension shows errors"**
- Make sure you selected the `chrome-extension` folder (not individual files)
- Enable Developer mode first
- Try removing and re-adding the extension

---

## 🎓 Pro Tips

### **For Team Use:**
- Share your whitelist URLs with the team
- Everyone should add the same development URLs
- Works great with localhost and staging environments

### **Multiple Projects:**
- Add all your project URLs to the whitelist
- Extension works across all of them
- No need to reconfigure for each project

### **Best Practices:**
- Use descriptive prompts: "Make the header taller and add shadow"
- Start with simple edits to learn the flow
- Use Design Mode for visual tweaks
- Use Chat Mode for complex tasks

---

## 📞 Need Help?

If you run into issues:

1. **Check Cursor Output:**
   - `Cmd+Shift+U` → Select "CodeGenie for Cursor"
   - Look for error messages

2. **Check Chrome Console:**
   - Press `F12` on your website
   - Look for red error messages

3. **Restart Everything:**
   - Close Cursor completely
   - Restart Cursor
   - Reload your website in Chrome

4. **Ask Your Peer Who Shared This:**
   - They can help troubleshoot specific issues
   - Share error messages if you see any

---

## 🎉 You're All Set!

Once installed, you can:
- ✅ Click any element to edit it
- ✅ Visual controls for design tweaks
- ✅ AI chat for general tasks
- ✅ Auto-submit prompts to Cursor
- ✅ Work on any website you whitelist

**Start by clicking any element on your page and describing what you want to change!** 🚀

---

## 🔄 Updates

When your peer shares an updated version:
1. **Remove old extensions:**
   - Cursor: Extensions panel → CodeGenie → Uninstall
   - Chrome: `chrome://extensions/` → CodeGenie → Remove

2. **Install new versions:**
   - Follow Steps 1 & 2 again with new files
   - Your whitelist settings might be lost (re-add URLs)

---

**Happy coding with CodeGenie!** ✨

