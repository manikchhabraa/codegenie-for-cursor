# 🧪 Testing Guide for CodeGenie v1.0.4

## Screenshot Capture Feature Testing

This guide will help you thoroughly test the new screenshot capture functionality.

---

## 📋 Pre-Testing Checklist

### 1. Build the Extension

```bash
cd ~/cursor-visual-editor-extension

# Compile TypeScript
npm run compile

# Package VSIX
npm run package
# Or if you need to change Node version:
# nvm use 20.19.3
# npm run package
```

**Expected Output:**
- `codegenie-for-cursor-1.0.4.vsix` created
- File size: ~1-2 MB
- No compilation errors

### 2. Install in Cursor

1. **Uninstall Previous Version**
   ```
   Cursor → Extensions (Cmd+Shift+X)
   Find "CodeGenie for Cursor"
   Click Uninstall
   Restart Cursor
   ```

2. **Install v1.0.4**
   ```
   Drag codegenie-for-cursor-1.0.4.vsix into Cursor
   Click "Install"
   Reload Window
   ```

3. **Verify Installation**
   ```
   Extensions → CodeGenie for Cursor
   Version should show: 1.0.4
   Status should be: Active (not "Activating...")
   ```

4. **Check Output Panel**
   ```
   Cmd+Shift+U → Select "CodeGenie for Cursor"
   Should see: "✅ CodeGenie for Cursor is now active"
   Should see: "CodeGenie server started on port 9876"
   ```

### 3. Setup Chrome Extension

1. **Copy Extension Files**
   ```bash
   # Make sure chrome-extension folder has updated content.js
   ls -la chrome-extension/content.js
   ```

2. **Load in Chrome**
   ```
   chrome://extensions
   Enable "Developer mode"
   Click "Load unpacked"
   Select: chrome-extension folder
   ```

3. **Reload Extension** (if already installed)
   ```
   chrome://extensions
   Find "Cursor Visual Editor"
   Click Reload 🔄
   ```

---

## 🎯 Test Cases

### Test 1: Basic Screenshot Capture (Edit Mode)

**Objective:** Verify screenshot checkbox appears and captures work in Edit Mode.

**Steps:**

1. **Setup**
   - Open a test project in Cursor
   - Start a dev server (e.g., `npm start`)
   - Open `http://localhost:3000` in Chrome
   - Make sure site is whitelisted in CodeGenie popup

2. **Activate Edit Mode**
   - Click the Edit button in floating bar (or press Alt+Shift+C)
   - You should see "CodeGenie activated!" notification

3. **Click an Element**
   - Click any button, heading, or div on the page
   - Dialog should open with element details

4. **Check Screenshot Checkbox**
   - Look for "📸 Include screenshot" checkbox in footer
   - It should be **unchecked by default**
   - It should have a left margin (12px from "Auto-submit" checkbox)

5. **Test Without Screenshot**
   - Leave checkbox unchecked
   - Enter instruction: "Make this element blue"
   - Click "Send to Cursor"
   - Progress should show: "Preparing → Sending → Successfully sent"
   - Check Cursor composer opened
   - Should NOT mention screenshot in prompt

6. **Test With Screenshot**
   - Click the same element again
   - **Check** the "📸 Include screenshot" checkbox
   - Enter instruction: "Match the color from the header"
   - Click "Send to Cursor"
   - Watch progress indicators:
     - ✅ "Preparing request..."
     - ✅ "Capturing screenshot..."
     - ✅ "Screenshot captured, sending to Cursor..."
     - ✅ "Successfully sent to Cursor!"
   - Check Cursor composer
   - Prompt should include: "📸 Screenshot for visual reference: .codegenie/screenshot-..."

7. **Verify Screenshot File**
   ```bash
   # In your project workspace
   ls -la .codegenie/
   # Should see: screenshot-2024-10-20T[timestamp].png
   
   # Check file size
   du -h .codegenie/*.png
   # Should be: 100KB - 500KB
   
   # Open screenshot
   open .codegenie/screenshot-*.png
   # Should show: Your webpage WITHOUT dialog/UI elements
   ```

**Expected Results:**
- ✅ Checkbox appears and works
- ✅ Screenshot captured successfully
- ✅ File saved to `.codegenie/` folder
- ✅ CodeGenie UI elements hidden in screenshot
- ✅ Screenshot referenced in Cursor prompt
- ✅ Progress indicators accurate

---

### Test 2: Screenshot in General Chat

**Objective:** Verify screenshot works in general chat mode.

**Steps:**

1. **Open General Chat**
   - Click the purple Chat button in floating bar
   - Dialog should open with "General AI Assistant" subtitle

2. **Check Screenshot Option**
   - Verify "📸 Include screenshot" checkbox is present
   - Should be unchecked by default

3. **Capture with Instruction**
   - Check the screenshot checkbox
   - Enter: "Create a button with similar styling to what you see"
   - Click "Send to Cursor"
   - Watch for "Capturing screenshot..." progress

4. **Verify in Cursor**
   - Check Cursor composer prompt
   - Should include workspace info
   - Should include: "📸 **Visual Reference:** A screenshot has been saved at..."
   - Should list screenshot features in prompt

5. **Check Screenshot**
   - Verify screenshot saved to `.codegenie/`
   - Open and inspect - should show current page state

**Expected Results:**
- ✅ Checkbox appears in general chat dialog
- ✅ Screenshot captured and saved
- ✅ Prompt includes visual reference section
- ✅ AI receives screenshot context

---

### Test 3: Screenshot Error Handling

**Objective:** Verify graceful error handling when screenshot fails.

**Steps:**

1. **Simulate Failure** (Optional - hard to reproduce)
   - Open DevTools Console
   - Block CDN: `https://cdnjs.cloudflare.com/*` using Network tab
   - Try to capture screenshot

2. **Expected Behavior**
   - Progress shows: "Screenshot failed, continuing without it..."
   - Request still sends to Cursor
   - No screenshot attached
   - User notified of failure
   - Can retry

**Expected Results:**
- ✅ No crashes or hangs
- ✅ User informed of failure
- ✅ Request proceeds without screenshot
- ✅ Can retry capture

---

### Test 4: Multi-Workspace Scenario

**Objective:** Verify screenshots save to correct workspace.

**Steps:**

1. **Open Multiple Projects**
   - Open 2+ project folders in Cursor
   - Start dev servers on different ports (e.g., :3000, :4000)

2. **Test Project 1**
   - Open `localhost:3000`
   - Capture screenshot with edit request
   - Check `project1/.codegenie/` folder
   - Should have screenshot

3. **Test Project 2**
   - Open `localhost:4000`
   - Capture screenshot with edit request
   - Check `project2/.codegenie/` folder
   - Should have screenshot

4. **Verify Workspace Detection**
   - Check Cursor Output Panel
   - Should see workspace detection logs
   - Should show correct workspace for each request

**Expected Results:**
- ✅ Screenshots saved to correct project folder
- ✅ Workspace detection works
- ✅ No cross-workspace pollution

---

### Test 5: Screenshot Quality & Content

**Objective:** Verify screenshot captures correct content.

**Steps:**

1. **Create Test Scenarios**
   - Page with colorful elements
   - Page with various font sizes
   - Page with spacing/margins
   - Page with images

2. **Capture Each Scenario**
   - Open Edit Mode
   - Click an element
   - Check screenshot checkbox
   - Submit
   - Review saved screenshot

3. **Check Screenshot Content**
   - Open each `.png` file
   - Verify:
     - ✅ Colors accurate
     - ✅ Text readable
     - ✅ Layout preserved
     - ✅ No CodeGenie UI visible
     - ✅ Current viewport only
     - ✅ Scroll position correct

**Expected Results:**
- ✅ High-quality PNG captures
- ✅ Accurate color reproduction
- ✅ Clean captures (no UI pollution)
- ✅ Viewport size matches
- ✅ File sizes reasonable (100-500KB)

---

### Test 6: Continuous Session with Screenshots

**Objective:** Verify screenshots work with continuous chat sessions.

**Steps:**

1. **First Request (New Session)**
   - Click element
   - Check screenshot checkbox
   - Instruction: "Change background to blue"
   - Submit
   - Check Cursor: Should see "🪄 New session started"

2. **Second Request (Same Session)**
   - Wait 5 seconds
   - Click same element
   - Check screenshot checkbox again
   - Instruction: "Add a border"
   - Submit
   - Check Cursor: Should see "📝 Request #2 added"
   - Should still reference screenshot

3. **Verify Both Screenshots**
   - Check `.codegenie/` folder
   - Should have 2 PNG files
   - Different timestamps
   - Both referenced in conversation

**Expected Results:**
- ✅ Multiple screenshots work in same session
- ✅ Each screenshot saved with unique name
- ✅ Both accessible to AI
- ✅ Session continuity maintained

---

### Test 7: Performance Testing

**Objective:** Verify performance is acceptable.

**Steps:**

1. **Measure Capture Time**
   - Click element
   - Check screenshot checkbox
   - Enter instruction
   - Start timer
   - Click submit
   - Note progress timestamps

2. **Expected Timings**
   - Capture: < 2 seconds
   - Save: < 1 second
   - Total overhead: < 3 seconds

3. **Test on Large Pages**
   - Navigate to a complex page (lots of elements)
   - Capture screenshot
   - Should still complete in reasonable time

4. **Check Browser Performance**
   - Open Performance tab in DevTools
   - Record during screenshot capture
   - Look for excessive CPU/memory usage

**Expected Results:**
- ✅ Fast capture (< 2 sec)
- ✅ No browser lag
- ✅ Reasonable memory usage
- ✅ html2canvas loaded only once

---

### Test 8: .gitignore Verification

**Objective:** Verify screenshots are git-ignored.

**Steps:**

1. **Capture Screenshots**
   - Create 2-3 screenshots using the extension

2. **Check Git Status**
   ```bash
   git status
   ```
   - Should NOT show `.codegenie/` folder
   - Should NOT show `screenshot-*.png` files

3. **Verify .gitignore**
   ```bash
   cat .gitignore
   # Should contain: .codegenie/
   ```

**Expected Results:**
- ✅ `.codegenie/` in `.gitignore`
- ✅ Screenshots not tracked by git
- ✅ Clean `git status` output

---

## 🐛 Common Issues & Solutions

### Issue 1: "Screenshot failed" Error

**Symptoms:**
- Progress shows "Screenshot failed"
- No screenshot saved

**Possible Causes:**
- html2canvas library failed to load
- CORS issues with images
- Complex CSS rendering failure

**Solutions:**
- Check console for errors
- Try with a simpler page
- Ensure page is fully loaded
- Check network tab for CDN blocks

---

### Issue 2: Checkbox Not Visible

**Symptoms:**
- Can't see "📸 Include screenshot" checkbox

**Possible Causes:**
- Chrome extension not reloaded
- Old content.js cached
- CSS not applied

**Solutions:**
```bash
# Hard reload Chrome extension
chrome://extensions → Reload button

# Clear cache
Cmd+Shift+R on page

# Check DevTools Console
F12 → Console → Look for CodeGenie logs
```

---

### Issue 3: Screenshot Shows CodeGenie UI

**Symptoms:**
- Captured screenshot includes dialog or highlights

**Possible Causes:**
- Race condition in hiding elements
- Timing issue

**Solutions:**
- Try again (usually resolves itself)
- If persistent, check content.js `captureScreenshot()` function
- Verify `visibility: 'hidden'` is applied before capture

---

### Issue 4: File Not Saved

**Symptoms:**
- No `.codegenie/` folder created
- No screenshot file

**Possible Causes:**
- Workspace detection failed
- File permissions issue
- Extension not running

**Solutions:**
```bash
# Check Cursor Output Panel
Cmd+Shift+U → CodeGenie for Cursor

# Manually create folder
mkdir .codegenie
chmod 755 .codegenie

# Check extension status
# Cursor → Extensions → CodeGenie should be "Active"
```

---

### Issue 5: Large File Sizes

**Symptoms:**
- Screenshots > 1 MB
- Slow upload

**Possible Causes:**
- Very large viewport
- High-resolution display
- Complex page content

**Solutions:**
- Normal behavior for retina displays
- Screenshots are acceptable up to ~2 MB
- Consider if screenshot is actually needed
- Base64 encoding adds ~33% size overhead

---

## ✅ Final Verification Checklist

After completing all tests, verify:

- [ ] Chrome extension checkbox appears in all 3 dialog types
- [ ] Screenshots capture successfully
- [ ] Files saved to `.codegenie/` folder
- [ ] Timestamps in filenames are unique
- [ ] Screenshots referenced in Cursor prompts
- [ ] CodeGenie UI hidden during capture
- [ ] File sizes reasonable (100-500KB)
- [ ] No linter errors
- [ ] No console errors
- [ ] Performance acceptable (< 3 sec)
- [ ] Multi-workspace works correctly
- [ ] Continuous sessions maintain screenshot context
- [ ] `.gitignore` includes `.codegenie/`
- [ ] Git doesn't track screenshots
- [ ] Error handling graceful
- [ ] Progress indicators accurate
- [ ] Extension activates without hanging

---

## 📊 Test Results Template

```markdown
# CodeGenie v1.0.4 Test Results

**Tester:** [Your Name]  
**Date:** [YYYY-MM-DD]  
**Environment:**
- OS: macOS [version]
- Cursor: [version]
- Chrome: [version]
- Node: [version]

## Test Summary

| Test Case | Status | Notes |
|-----------|--------|-------|
| 1. Basic Screenshot (Edit) | ✅ PASS | |
| 2. Screenshot (General Chat) | ✅ PASS | |
| 3. Error Handling | ✅ PASS | |
| 4. Multi-Workspace | ✅ PASS | |
| 5. Screenshot Quality | ✅ PASS | |
| 6. Continuous Session | ✅ PASS | |
| 7. Performance | ✅ PASS | |
| 8. .gitignore | ✅ PASS | |

## Issues Found

[List any issues encountered]

## Overall Assessment

- **Stability:** Stable / Unstable
- **Performance:** Excellent / Good / Acceptable / Poor
- **Usability:** Easy / Moderate / Difficult
- **Recommendation:** Ready for Release / Needs Work

## Additional Notes

[Any other observations]
```

---

## 🎉 Success Criteria

Version 1.0.4 is ready for release when:

1. ✅ All 8 test cases pass
2. ✅ No critical bugs found
3. ✅ Performance within acceptable limits
4. ✅ Documentation complete
5. ✅ CHANGELOG.md updated
6. ✅ RELEASE notes written
7. ✅ `.gitignore` properly configured
8. ✅ VSIX builds without errors
9. ✅ Extension activates instantly
10. ✅ Screenshots save correctly

---

**Good luck with testing! 🚀**

If you find any issues, document them clearly with:
- Steps to reproduce
- Expected vs actual behavior
- Console errors (if any)
- Screenshots of the issue (yes, screenshots of screenshot issues! 😄)


