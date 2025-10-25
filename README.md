# CodeGenie for Cursor

**Your wish is my command** 🧞‍♂️✨

Turn localhost into a visual editor for Cursor! Click any element on your dev site, describe what you want changed, and it automatically sends the edit request to Cursor with full context.

## 🎯 Features

- **Visual Element Selection**: Click any element on localhost to edit it
- **Context-Aware**: Captures element properties, styles, and React component names
- **Background Operation**: No focus stealing - Cursor stays in background
- **Auto-Submit**: Optional automatic submission to Composer
- **Beautiful UI**: Modern, non-intrusive editing dialog

## 🏗️ Architecture

This project consists of two parts:

### 1. Cursor Extension
- Runs a local HTTP server (default port: 9876)
- Receives edit requests from Chrome extension
- Triggers Cursor's Composer with context
- Registers custom URI handlers
- Avoids focus changes using extension API

### 2. Chrome Extension
- Injects visual editor UI on localhost pages
- Captures element context (CSS, React components, etc.)
- Sends edit requests to Cursor extension
- Shows editing dialog with auto-submit option

## 📦 Installation

### Cursor Extension

1. Open this folder in Cursor
2. Install dependencies:
   ```bash
   npm install
   ```
3. Compile TypeScript:
   ```bash
   npm run compile
   ```
4. In Cursor, press `Cmd+Shift+P` and run "Developer: Install Extension from Location"
5. Select this folder
6. The server will start automatically (check status bar)

**Alternative: Package as VSIX**
```bash
npm run package
```
Then install the `.vsix` file in Cursor.

### Chrome Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select the `chrome-extension` folder from this project
5. Pin the extension for easy access

## 🚀 Usage

1. **Start Development Server**: Run your localhost app (e.g., `npm run dev`)

2. **Open in Chrome**: Visit `http://localhost:3000` (or your dev URL)

3. **Activate Editor**: Click the extension icon or press `Alt+Shift+C`

4. **Select Element**: Click any element you want to edit

5. **Describe Changes**: Enter your instruction (e.g., "Make this button blue and rounded")

6. **Send to Cursor**: Click "Send to Cursor" or press `Cmd/Ctrl+Enter`

7. **Cursor Does the Work**: The edit request appears in Cursor Composer with full context!

## ⌨️ Keyboard Shortcuts

### Global Shortcuts
- **`Alt+Shift+C`** - Toggle editor mode on/off

### While Editor is Active
- **`ESC`** - Close dialog (if open) or disable editor mode
  - First press: Closes the edit dialog
  - Second press: Turns off editor mode completely

### In Edit Dialog
- **`Cmd/Ctrl+Enter`** - Submit changes to Cursor
- **`ESC`** - Close dialog without submitting

## 🛡️ Whitelist Protection

CodeGenie only activates on whitelisted websites. By default, it's enabled on:
- `http://localhost` (all ports)
- `http://127.0.0.1` (all ports)

**To add more sites:**
1. Click the CodeGenie extension icon
2. Go to "Advanced Settings"
3. Add URLs under "Allowed Websites"
4. Click "Add URL"

The extension will NOT run on non-whitelisted sites for security.

## ⚙️ Configuration

### Cursor Extension Settings

Access via `Cmd+,` → Search "CodeGenie for Cursor"

- **Port**: Server port (default: 9876)
- **Auto Start**: Start server on extension activation (default: true)

### Chrome Extension Settings

Click extension icon → Settings

- **Cursor Server Port**: Must match Cursor extension port

## 🔧 Advanced Usage

### Custom Element Context

The Chrome extension captures:
- Tag name, ID, classes
- CSS selector
- Current styles (color, font, layout)
- React component name (if detected)
- Element dimensions
- Nearby text content

### API Endpoint

The Cursor extension exposes:

```
POST http://localhost:9876/edit
Content-Type: application/json

{
  "instruction": "Make this button blue",
  "elementContext": {
    "tagName": "button",
    "className": "submit-btn",
    "styles": { "backgroundColor": "red" },
    "selector": "button.submit-btn"
  },
  "filePath": "/src/components/Button.tsx",
  "autoSubmit": true
}
```

### Keyboard Shortcuts

- `Alt+Shift+C`: Toggle editor mode
- `Cmd/Ctrl+Enter`: Submit edit (in dialog)
- `Esc`: Close dialog

## 🎨 How It Works

### The Challenge

Cursor has deeplinks (`cursor://...`), but they:
1. Always steal focus
2. Don't accept rich context
3. Can't auto-submit

### The Solution

1. **Chrome Extension** captures element context on localhost
2. **HTTP Server** in Cursor extension receives requests
3. **Extension API** triggers Composer without focus change
4. **composer.createNew** accepts `partialState` for context
5. **autoSubmit** option executes immediately

### Focus Management

Instead of using deeplinks (which trigger `open` command), we:
- Use Cursor extension API directly
- Call `workbench.action.chat.open` with context
- No `open` command = no focus change!

Inspired by macOS `open -g` flag, but better.

## 🐛 Troubleshooting

### "Not connected" in Chrome

1. Check Cursor extension is installed and active
2. Verify server is running: `http://localhost:9876/health`
3. Check port matches in both extensions
4. Restart Cursor

### Elements not highlighting

1. Refresh the page
2. Disable conflicting extensions (React DevTools, etc.)
3. Check browser console for errors

### Edit not appearing in Cursor

1. Ensure Cursor is running
2. Check Cursor extension logs (Help → Toggle Developer Tools)
3. Try manual submission (uncheck auto-submit)

## 🔮 Future Enhancements

- [ ] Support for remote dev servers (with auth)
- [ ] File path detection from source maps
- [ ] Multi-element selection
- [ ] Undo/redo tracking
- [ ] Saved prompts/templates
- [ ] Screenshot attachment
- [ ] Figma integration

## 📝 Technical Details

### Cursor Extension Stack
- TypeScript
- Express.js (HTTP server)
- VS Code Extension API
- Cursor Composer API

### Chrome Extension Stack
- Manifest V3
- Content Scripts
- Service Worker
- Native messaging (future)

## 🙏 Inspiration

Inspired by [Bugbot](https://bugbot.com) and its "Fix in Cursor" feature. Thanks to the Cursor team for building such an extensible editor!

## 📄 License

MIT License - feel free to use, modify, and distribute.

## 🤝 Contributing

Contributions welcome! Please open issues or PRs.

---

**Built with ❤️ for the Cursor community**

