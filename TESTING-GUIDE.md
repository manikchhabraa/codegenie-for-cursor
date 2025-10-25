# 🚀 CodeGenie for Cursor - Complete Testing Guide

## ✅ What Was Fixed

**The Issue:** Extension was stuck on "Activating..." in Cursor

**The Fix:**
- Made `activate()` function async to properly handle server startup
- Made `startServer()` return a Promise that resolves when server is ready
- Added proper error handling with try/catch
- Extension now activates immediately, server starts in background

---

## 📦 Package Created

**VSIX File:** `codegenie-for-cursor-1.0.0.vsix` (18.73 KB)

**Location:** `~/cursor-visual-editor-extension/codegenie-for-cursor-1.0.0.vsix`

---

## 🎯 Step-by-Step Testing Instructions

### **Part 1: Install the Cursor Extension**

#### **Option A: Install from VSIX (Recommended)**

1. **Open Cursor**

2. **Install the VSIX:**
   ```bash
   # Method 1: Command line
   cursor --install-extension ~/cursor-visual-editor-extension/codegenie-for-cursor-1.0.0.vsix
   
   # Method 2: GUI
   # Open Command Palette (Cmd+Shift+P)
   # Type: "Extensions: Install from VSIX"
   # Select: codegenie-for-cursor-1.0.0.vsix
   ```

3. **Verify Installation:**
   - Open Extensions view (`Cmd+Shift+X`)
   - Search for "CodeGenie"
   - Should show "CodeGenie for Cursor" as installed

4. **Check Server Status:**
   - Open Output panel (`Cmd+Shift+U`)
   - Select "CodeGenie for Cursor" from dropdown
   - Should see: "CodeGenie server started on port 9876"

#### **Option B: Run in Development Mode**

1. **Open the project in Cursor:**
   ```bash
   cd ~/cursor-visual-editor-extension
   cursor .
   ```

2. **Press F5** to launch Extension Development Host

3. **New Cursor window opens** with the extension loaded

---

### **Part 2: Install Chrome Extension**

1. **Open Chrome and go to:**
   ```
   chrome://extensions/
   ```

2. **Enable "Developer mode"** (toggle in top-right corner)

3. **Click "Load unpacked"**

4. **Select folder:**
   ```
   ~/cursor-visual-editor-extension/chrome-extension
   ```

5. **Verify Installation:**
   - Extension should appear with icon
   - Name: "CodeGenie for Cursor"
   - Description: "Your wish is my command..."

---

### **Part 3: Configure the Extension**

1. **Click the CodeGenie extension icon** in Chrome toolbar

2. **Configure Whitelist:**
   - Add `http://localhost:8000`
   - Add `http://127.0.0.1:8000`
   - Add `http://mmtstaging.quest2travel.org:8000`
   - Click "Add URL" for each

3. **Enable Edit Mode:**
   - Toggle "Edit Mode" switch to ON
   - Should show green checkmark

4. **Verify Server Connection:**
   - Extension will test connection to `http://localhost:9876`
   - Should show "Server is running" status

---

### **Part 4: Test the Demo Page**

#### **Start Demo Server:**

```bash
cd ~/cursor-visual-editor-extension
node serve-demo.js
```

**Output should show:**
```
✨ CodeGenie Demo Server
🌐 Server running at:
   → http://localhost:8000
   → http://127.0.0.1:8000
```

#### **Open Demo Page:**

1. Go to: `http://localhost:8000`
2. You should see the demo page with sample elements

---

### **Part 5: Test Edit Mode**

#### **Test 1: Basic Element Editing**

1. **Activate Edit Mode:**
   - Look for floating buttons in bottom-right corner
   - Click the "Edit" button (or press `Alt+Shift+C`)
   - Button should turn cyan/blue

2. **Select an Element:**
   - Hover over any element on the page
   - Element highlights with cyan border
   - Click the element

3. **Edit Dialog Appears:**
   - Shows element context (tag, classes, etc.)
   - Text input for your instruction
   - Quick action buttons

4. **Try Quick Actions:**
   - Click "Make it bigger" → Should open Cursor Composer
   - Click "Change color" → Should prompt for color
   - Click "Hide this" → Should make element invisible

5. **Custom Edit:**
   - Type: "Change the background to gradient purple"
   - Click "Send to Cursor"
   - Cursor Composer should open with the request

6. **Verify in Cursor:**
   - Composer window opens automatically
   - Prompt is pre-filled with context
   - Prompt auto-submits
   - AI should start processing

#### **Test 2: Design Mode**

1. **Switch to Design Mode:**
   - Click the "Design" button in floating toggle
   - Edit Mode turns off automatically

2. **Select an Element:**
   - Click any element
   - Design toolbar appears with visual controls

3. **Try Visual Adjustments:**
   - **Colors:** Change background, text color
   - **Typography:** Font size, weight, spacing
   - **Spacing:** Padding, margin sliders
   - **Borders:** Width, style, color, radius
   - **Effects:** Box shadow, opacity
   - **Layout:** Display, align, justify

4. **Apply Changes:**
   - Make several visual tweaks
   - See changes live on the page
   - Click "Apply to Cursor"
   - Should generate smart prompt with all changes

5. **Revert Changes:**
   - Click "Revert All"
   - Element returns to original state

#### **Test 3: General Chat**

1. **Click the Chat button** (purple icon)

2. **General Chat Dialog Opens:**
   - No element context
   - Pure AI chat interface

3. **Try General Tasks:**
   - "Create a new contact form component"
   - "Add dark mode toggle to the app"
   - "Optimize images for performance"

4. **Verify:**
   - Request sent to Cursor
   - Composer opens with your prompt
   - No element context included

---

### **Part 6: Test Keyboard Shortcuts**

1. **Alt+Shift+C:**
   - Should toggle Edit Mode on/off
   - Notification appears

2. **ESC Key Behavior:**
   - **If dialog open:** Closes dialog
   - **If toolbar open:** Closes toolbar
   - **If mode active:** Turns off current mode
   - Notification shows what was closed

---

### **Part 7: Test on Your Actual Site**

1. **Add your site to whitelist:**
   - Open extension popup
   - Add: `http://mmtstaging.quest2travel.org:8000`
   - Click "Add URL"

2. **Navigate to your site:**
   - Open your staging site in Chrome
   - Floating toggle should appear in bottom-right

3. **Test Real Edits:**
   - Enable Edit Mode
   - Click elements you want to modify
   - Test the complete workflow

4. **Verify Changes:**
   - Check that Cursor receives context
   - Verify file paths are detected
   - Confirm changes apply to correct files

---

## 🎨 Visual Elements to Test

### **Floating Toggle:**
- **Collapsed state:** 56px wide, icons only
- **On hover:** Expands to 200px, shows labels
- **Active mode:** Green pulsing dot indicator
- **Drag handle:** Dots at top, draggable
- **Tooltips:** Appear on hover with shortcuts

### **Edit Dialog:**
- **Header:** "CodeGenie for Cursor" + AI badge
- **Element info:** Tag, classes, ID, selector
- **Text input:** Large textarea for instructions
- **Quick actions:** Professional buttons without emojis
- **Progress:** Spinner appears during submission

### **Design Toolbar:**
- **Header:** Shows selected element
- **Collapsible sections:** Colors, Typography, Spacing, etc.
- **Live controls:** Color picker, sliders, dropdowns
- **Changes summary:** Shows tracked modifications
- **Action buttons:** Apply and Revert

### **Notifications:**
- **Professional messages** (no emojis)
- **Bottom-center position**
- **4-second duration**
- **Smooth fade animations**

---

## 🐛 Troubleshooting

### **Extension stuck on "Activating"**
✅ **FIXED!** The new version resolves this. Reinstall the VSIX.

### **Server not starting**
```bash
# Check if port 9876 is in use
lsof -i :9876

# Kill existing process
kill -9 <PID>

# Or change port in Cursor settings
# Settings → Extensions → CodeGenie → Port
```

### **Chrome extension not connecting**
1. Check server status in Cursor Output panel
2. Verify whitelist includes your URL
3. Check browser console for errors (F12)
4. Ensure port 9876 is accessible

### **Floating toggle not appearing**
1. Check if site is whitelisted
2. Open browser console, look for errors
3. Reload the page
4. Check if extension is enabled

### **Composer not opening**
1. Verify Cursor is running and active
2. Check Output panel for errors
3. Try manual command: Cmd+Shift+P → "Start CodeGenie Server"
4. Check if composer.createNew command exists

### **Changes not applying**
1. Make sure file paths are detected correctly
2. Verify workspace has the files open
3. Check Cursor's agent mode is working
4. Try simpler prompts first

---

## 📊 Expected Console Output

### **Cursor Output Panel:**
```
CodeGenie for Cursor is now active
CodeGenie server listening on http://localhost:9876
✅ CodeGenie server auto-started successfully
✅ CodeGenie for Cursor activation complete
```

### **Chrome Console (on whitelisted site):**
```
✅ CodeGenie initialized successfully
Edit Mode: ON
Server connection: OK
```

### **When Sending Request:**
```
🎯 Sending request to Cursor...
✅ Request sent successfully
```

---

## 🎯 Success Criteria

You'll know everything is working when:

✅ Extension installs without "Activating" hang
✅ Server starts automatically on Cursor launch
✅ Chrome extension shows in toolbar
✅ Floating toggle appears on whitelisted sites
✅ Hover expands toggle smoothly
✅ Edit Mode highlights elements
✅ Clicking element opens dialog
✅ Sending request opens Cursor Composer
✅ Composer auto-fills and submits prompt
✅ Design Mode shows visual controls
✅ General Chat opens without element context
✅ ESC key closes dialogs and disables modes
✅ Keyboard shortcuts work

---

## 🚀 Advanced Testing

### **Test Multiple Modes:**
1. Enable Edit Mode → Should work
2. Enable Design Mode → Edit Mode turns off automatically
3. Click Chat → Works independently
4. Enable Edit Mode again → Design Mode turns off

### **Test Drag & Drop:**
1. Grab the drag handle (3 dots at top)
2. Move floating toggle around screen
3. Position persists on page reload

### **Test Responsive Behavior:**
1. Resize browser window
2. Floating toggle stays positioned
3. Design Mode highlight stays aligned
4. Dialogs remain centered

### **Test Error Handling:**
1. Stop Cursor server
2. Try to send request
3. Should show error notification
4. Restart server, try again

---

## 📝 Testing Checklist

Copy this to track your testing:

```
Chrome Extension:
[ ] Loads without errors
[ ] Shows in toolbar
[ ] Popup opens and works
[ ] Whitelist management works
[ ] Mode toggles work
[ ] Settings persist

Cursor Extension:
[ ] Installs from VSIX
[ ] Activates immediately (no hang)
[ ] Server starts on port 9876
[ ] Output panel shows success
[ ] Commands appear in palette

Floating Toggle:
[ ] Appears on whitelisted sites
[ ] Collapses to 56px by default
[ ] Expands to 200px on hover
[ ] Shows tooltips on hover
[ ] Drag handle works
[ ] Position persists

Edit Mode:
[ ] Toggle activates mode
[ ] Elements highlight on hover
[ ] Click shows dialog
[ ] Quick actions work
[ ] Custom prompts work
[ ] Composer opens and submits

Design Mode:
[ ] Toggle activates mode
[ ] Edit Mode turns off
[ ] Toolbar appears on click
[ ] Visual controls work
[ ] Changes apply live
[ ] Revert works
[ ] Apply to Cursor works

General Chat:
[ ] Button opens dialog
[ ] No element context
[ ] Prompts send to Cursor
[ ] Works independently

Keyboard Shortcuts:
[ ] Alt+Shift+C toggles Edit Mode
[ ] ESC closes dialogs
[ ] ESC closes toolbar
[ ] ESC disables modes

Integration:
[ ] Cursor receives requests
[ ] Prompts auto-submit
[ ] File paths detected
[ ] Changes apply correctly
[ ] Notifications appear
```

---

## 🎉 You're Ready!

Your CodeGenie extension is now:
- ✅ Fully compiled
- ✅ Packaged as VSIX
- ✅ Activation issue fixed
- ✅ Ready for production use

**Next Steps:**
1. Install the VSIX in Cursor
2. Load Chrome extension
3. Add your sites to whitelist
4. Start editing visually! 🚀

**Need Help?**
- Check the console logs
- Review the Output panel in Cursor
- Check the browser console (F12)
- Refer to README.md for more details

---

**Enjoy your new visual editing superpowers!** ✨



