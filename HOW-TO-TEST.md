# 🎯 Quick Test Guide - v1.0.4

## The Fix

**Problem:** Extension was creating a new chat window for each request.
**Solution:** First request creates new chat, subsequent requests continue in the SAME chat.

---

## 5-Minute Test

### 1. Install
```bash
# In Cursor:
Drag codegenie-for-cursor-1.0.4.vsix into Cursor window

# In Chrome:
chrome://extensions → Reload CodeGenie button
```

### 2. Test Continuity

**First Request:**
```
1. Open your dev site (e.g., localhost:3000)
2. Click any button
3. Type: "Make this blue"
4. Send to Cursor
```
→ ✅ NEW chat opens, button turns blue

**Second Request:**
```
1. Click same button
2. Type: "Add a shadow"
3. Send to Cursor
```
→ ✅ SAME chat (no new window!), button gets shadow + stays blue

**Third Request:**
```
1. Click same button
2. Type: "Center it"
3. Send to Cursor
```
→ ✅ STILL same chat, button is centered + blue + shadow

---

## ✅ Success Indicators

- Only ONE chat window in Cursor
- Notification shows: "📝 Request #2", "📝 Request #3"
- All changes accumulate on the element
- AI mentions previous changes in responses

---

## 🔍 Check Logs

```
Cmd+Shift+U in Cursor → Select "CodeGenie for Cursor"
```

You should see:
```
🎯 Cursor composer: new session in "my-project"
✅ 🪄 New session started!
🎯 Cursor composer: continuing session (1 requests) in "my-project"
✅ 📝 Request #2 added!
🎯 Cursor composer: continuing session (2 requests) in "my-project"
✅ 📝 Request #3 added!
```

---

## ❌ If It's Not Working

1. **Fully quit Cursor** (Cmd+Q)
2. **Restart Cursor**
3. **Try again** - sometimes first load needs refresh
4. **Check logs** for "Focus & paste failed" errors

---

## 🎉 That's It!

If you see ONE chat with multiple requests → **It's working!** ✅

See **TESTING-v1.0.4.md** for comprehensive test scenarios.

---

*v1.0.4 | 2025-10-18*
