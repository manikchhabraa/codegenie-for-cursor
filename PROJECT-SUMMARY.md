# CodeGenie for Cursor - Project Summary

## 🎯 What This Is

A complete implementation of a Chrome → Cursor bridge that lets you visually edit localhost web pages. Click any element, describe changes, and Cursor applies them with full context.

## 📦 What's Included

### 1. Cursor Extension (`/src/extension.ts`)
- **Local HTTP Server**: Receives edit requests on port 9876
- **Express API**: `/edit` endpoint for Chrome extension communication
- **Composer Integration**: Triggers Cursor's internal composer API
- **Context Builder**: Formats element data for AI understanding
- **No Focus Stealing**: Uses extension API instead of deeplinks
- **Auto-submit Support**: Optional automatic execution

**Key Features:**
- Health check endpoint at `/health`
- Configurable port (default: 9876)
- Auto-start on Cursor launch
- Error handling and logging
- URI handler for custom deeplinks

### 2. Chrome Extension (`/chrome-extension/`)

**Content Script** (`content.js`):
- Visual element highlighting on hover
- Click-to-select functionality
- Context extraction (CSS, styles, React components)
- Modal dialog for instructions
- Keyboard shortcuts (Cmd+Enter to submit)

**Background Script** (`background.js`):
- Extension state management
- Connection health checks
- Browser action handling
- Keyboard command registration

**Popup** (`popup.html/js`):
- Connection status indicator
- Port configuration
- Quick settings access

**Styles** (`styles.css`):
- Beautiful, non-intrusive UI
- Smooth animations
- Modern design system
- Notification system

### 3. Documentation

- **README.md**: Complete project documentation
- **SETUP.md**: Quick start guide (5-minute setup)
- **PROJECT-SUMMARY.md**: This file
- **Icon instructions**: How to generate icon files

### 4. Demo & Testing

- **example-demo.html**: Beautiful demo page with various elements
- **serve-demo.js**: Simple Node.js server for testing
- **setup.sh**: Automated setup script

## 🏗️ Architecture

```
┌─────────────────────┐
│   Chrome Browser    │
│  (localhost:3000)   │
└──────────┬──────────┘
           │
           │ Click Element
           ↓
┌─────────────────────┐
│  Chrome Extension   │
│  - content.js       │
│  - Captures context │
└──────────┬──────────┘
           │
           │ POST /edit
           │ (HTTP)
           ↓
┌─────────────────────┐
│  Cursor Extension   │
│  - Express Server   │
│  - Port 9876        │
└──────────┬──────────┘
           │
           │ executeCommand()
           ↓
┌─────────────────────┐
│  Cursor Composer    │
│  - Full context     │
│  - Auto-submit      │
└─────────────────────┘
```

## 🔑 Key Technical Decisions

### 1. HTTP Server vs. Deeplinks
**Choice**: HTTP Server  
**Reason**: Deeplinks always steal focus. HTTP + Extension API keeps Cursor in background.

### 2. Express.js for Server
**Choice**: Express  
**Reason**: Simple, well-tested, easy CORS handling, JSON parsing built-in.

### 3. Content Script Injection
**Choice**: Manifest-based injection  
**Reason**: Automatic on localhost, no user action needed, reliable.

### 4. Context Extraction Strategy
**Choice**: Multi-layered (CSS, styles, React, DOM)  
**Reason**: More context = better AI edits. Gracefully degrades if some unavailable.

### 5. Auto-Submit Option
**Choice**: User-configurable checkbox  
**Reason**: Power users want speed, new users want confirmation.

## 📊 File Structure

```
cursor-visual-editor-extension/
├── src/
│   └── extension.ts           # Cursor extension main code
├── chrome-extension/
│   ├── manifest.json          # Chrome extension config
│   ├── content.js             # Element selection & capture
│   ├── background.js          # State management
│   ├── popup.html/js          # Extension popup UI
│   ├── styles.css             # UI styling
│   ├── icon.svg               # Extension icon (SVG)
│   └── icon-instructions.txt  # How to generate PNGs
├── package.json               # Node dependencies & scripts
├── tsconfig.json              # TypeScript config
├── README.md                  # Main documentation
├── SETUP.md                   # Quick start guide
├── setup.sh                   # Automated setup
├── serve-demo.js              # Demo server
├── example-demo.html          # Test page
└── .vscodeignore              # Extension packaging config
```

## 🚀 Setup Summary

**Prerequisites**: Node.js, Chrome, Cursor

**Cursor Extension**:
```bash
npm install && npm run compile
# Then: Cmd+Shift+P → Install Extension from Location
```

**Chrome Extension**:
```
chrome://extensions/ → Load unpacked → chrome-extension folder
```

**Test**: `node serve-demo.js` → Open http://localhost:3000

## 🎨 What You Can Edit

With this extension, users can:
- Change colors, fonts, sizes
- Modify text content
- Adjust spacing, margins, padding
- Alter layouts and positioning
- Add/remove CSS classes
- Change component props (React)
- Add new functionality
- Fix bugs visually

## 🔮 Possible Enhancements

### Short Term
- [ ] File path detection from source maps
- [ ] Better React component detection
- [ ] Multi-element selection
- [ ] Saved prompt templates
- [ ] Undo/redo tracking

### Long Term
- [ ] Remote server support (with auth)
- [ ] Screenshot attachment
- [ ] Figma integration
- [ ] Team collaboration
- [ ] Edit history
- [ ] A/B testing integration

## 🐛 Known Limitations

1. **Localhost Only**: Chrome extension only works on localhost (security)
2. **React Detection**: Basic - uses internal properties that may change
3. **File Paths**: Guessing only - no source map parsing yet
4. **No Undo**: Can't revert changes made in Cursor
5. **Single Element**: Can't select multiple elements at once

## 🔧 Configuration

### Cursor Extension Settings
- `cursorVisualEditor.port` - Server port (default: 9876)
- `cursorVisualEditor.autoStart` - Auto-start server (default: true)

### Chrome Extension Settings
- Port configuration (must match Cursor)
- Auto-submit preference (default: true)

## 📝 API Reference

### POST /edit
```json
{
  "instruction": "Make this button blue",
  "elementContext": {
    "tagName": "button",
    "className": "submit-btn",
    "id": "submit",
    "selector": "button#submit",
    "styles": { "backgroundColor": "red" },
    "textContent": "Submit",
    "componentName": "SubmitButton",
    "dimensions": { "width": 120, "height": 40 }
  },
  "filePath": "/src/components/Button.tsx",
  "autoSubmit": true
}
```

### GET /health
```json
{
  "status": "ok",
  "message": "CodeGenie for Cursor Bridge is running"
}
```

## 🎯 Success Metrics

**Extension is working when:**
- ✅ Health endpoint returns 200 OK
- ✅ Chrome extension shows "Connected"
- ✅ Elements highlight on hover
- ✅ Dialog appears on click
- ✅ Cursor Composer opens with context
- ✅ Edits contain element information

## 🤝 Contributing

This is a complete, working implementation. To extend:

1. **Add new context types**: Edit `getElementContext()` in `content.js`
2. **Improve file detection**: Enhance `guessFilePath()` function
3. **Better React support**: Update `findReactComponentName()`
4. **New endpoints**: Add routes in `src/extension.ts`
5. **UI improvements**: Modify `chrome-extension/styles.css`

## 📚 Learning Resources

- [VS Code Extension API](https://code.visualstudio.com/api)
- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Cursor Documentation](https://cursor.sh/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)

## 💡 Inspiration & Credit

Inspired by **Bugbot**'s "Fix in Cursor" feature and the concept of visual editing tools like Webflow and Framer.

Special thanks to the Cursor team for building an extensible editor!

---

**Built with ❤️ - Ready to use!**

