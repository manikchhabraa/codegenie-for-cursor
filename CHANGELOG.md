# Changelog

All notable changes to CodeGenie for Cursor will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.4] - 2024-10-20

### Added
- **Screenshot Capture Feature** 📸
  - New checkbox "📸 Include screenshot" in all dialog types
  - Capture current viewport screenshot for visual context
  - Available in Edit Mode, Design Mode, and General Chat
  - Screenshots automatically saved to `.codegenie/` folder in workspace
  - Visual reference included in Cursor AI prompts
  - Uses html2canvas library for high-quality captures

### Features
- **Automatic Screenshot Processing**
  - Screenshots captured before dialog is hidden
  - Base64 encoding for efficient transfer
  - Saved with timestamp in filename (e.g., `screenshot-2024-10-20T15-30-45.png`)
  - UI elements (dialogs, highlights, toolbars) automatically hidden during capture
  - Progress indicators show capture status

- **AI Context Enhancement**
  - Screenshots referenced in prompts for better visual understanding
  - Cursor AI can see the current UI state
  - Improves accuracy for visual/layout tasks
  - Helps with color matching, spacing, and alignment requests

### Technical Details
- Added `html2canvas` library loaded from CDN
- Implemented `captureScreenshot()` function in content.js
- Added `saveScreenshot()` function in extension.ts
- Screenshots stored in workspace `.codegenie/` directory
- Updated `buildGeneralChatPrompt()` to include screenshot reference
- Added `.codegenie/` to `.gitignore` to prevent commit of screenshots
- Chrome extension sends screenshot as base64 in request payload
- VS Code extension converts base64 to PNG file

### Changed
- Dialog footers now include screenshot checkbox (unchecked by default)
- Submit functions updated to check screenshot option
- Server endpoint accepts optional `screenshot` parameter
- Prompt messages now indicate when screenshot is included

### Files Modified
- `chrome-extension/content.js`: Added screenshot capture and UI checkboxes
- `src/extension.ts`: Added screenshot saving and prompt enhancements
- `package.json`: Version bumped to 1.0.4
- `.gitignore`: Added `.codegenie/` folder

## [1.0.3] - 2024-10-18

### Added
- **Continuous Chat Sessions** 🎉
  - All requests now continue in the same chat/conversation
  - AI maintains context of ALL previous changes
  - No more creating new chat for each request
  - Session tracking with request counter
  - First request → New session
  - Subsequent requests → Continue in same chat
  - AI remembers and builds upon previous changes

- **Session Management**
  - New command: "CodeGenie: Reset Chat Session"
  - Sessions automatically tracked per workspace
  - Switching workspaces starts new session
  - Session info shown in notifications
  - Request counter displayed (e.g., "Request #3")

- **Enhanced Prompts for Continuity**
  - First message: "🪄 CodeGenie Session Started - CONTINUOUS SESSION MODE"
  - Follow-up messages: "📝 Request #X (Continuing conversation)"
  - AI explicitly instructed to:
    - Remember all previous changes
    - Build upon earlier modifications
    - Track modified files
    - Maintain consistency

### Changed
- Prompts now indicate if starting new session vs continuing
- Notifications show session type and request count
- Backend tracks active session state
- Response includes session information

### Technical Details
- Added `activeComposerSession` tracking with:
  - `active` flag
  - `requestCount` counter
  - `lastWorkspace` for workspace-specific sessions
  - `startTime` for session age tracking
- Sessions persist until:
  - User manually resets
  - Workspace changes
  - Extension restarts
- Each request checks if continuing or starting new

## [1.0.2] - 2024-10-17

### Fixed
- **Critical**: Fixed activation hanging issue (again)
  - Changed `activate()` from `async` to synchronous function
  - Used `setImmediate()` for server auto-start to ensure non-blocking
  - Extension now activates instantly without any delays
  
- **Critical**: Fixed wrong workspace issue when multiple repos are open
  - Added intelligent workspace detection based on URL and file path
  - Extension now opens a file from the correct workspace before creating composer
  - Prompts now explicitly include workspace name and path
  - Added warning when workspace cannot be detected
  - Workspace detection strategies:
    1. Match by file path (if provided)
    2. Match by URL/port (e.g., localhost:3000 → project name)
    3. Use currently active editor's workspace
    4. Fall back to first workspace with warning

- **Fixed**: Floating bar not appearing on page load
  - Added DOM ready checks before creating UI elements
  - Added retry logic if body is not yet available
  - Added console logs to track initialization
  - Floating bar now appears reliably as soon as page is ready

### Added
- **New endpoint**: `/detect-workspace` for debugging workspace detection
- **Workspace context in prompts**: All prompts now include target workspace info
- **Page URL tracking**: Chrome extension sends `pageUrl` to backend for workspace detection
- **Enhanced logging**: Better console output for debugging multi-workspace scenarios

### Changed
- `triggerComposer()` now accepts workspace parameter
- `buildContextMessage()` now includes workspace information when multiple workspaces are open
- Added `buildGeneralChatPrompt()` for general chat requests with workspace context
- Chrome extension initialization improved with DOM ready checks

### Technical Details
- Extension activation is now fully synchronous
- Server starts using `setImmediate()` to defer until after activation completes
- Workspace detection uses multiple strategies with fallback chain
- File from target workspace is opened before creating composer to set correct context

## [1.0.1] - 2024-10-16

### Fixed
- **Critical**: Fixed "Activating..." hang in Cursor IDE
  - Changed server auto-start to non-blocking mode
  - Extension now activates instantly regardless of server status
  - Server starts in background without blocking extension activation

### Changed
- Improved `.vscodeignore` to exclude distribution folders and reduce VSIX size
- Updated `create-distribution.sh` to dynamically read version from `package.json`
- ZIP filename now automatically matches package version

### Technical Details
- Changed `await startServer(context)` to `startServer(context).then().catch()`
- This allows extension activation to complete immediately
- Server continues starting in background asynchronously

## [1.0.0] - 2024-10-15

### Added
- Initial release of CodeGenie for Cursor
- Visual element editing directly from browser
- Three modes: Edit Mode, Design Mode, and General Chat
- Chrome extension with floating controls
- Cursor extension with local server (port 9876)
- Auto-submission to Cursor Composer with `@Web` context
- Whitelist protection for selective site activation
- Keyboard shortcuts: `Alt+Shift+C` to toggle, `ESC` to close/exit
- Design Mode with visual controls:
  - Colors (background, text, border)
  - Typography (font size, weight, alignment)
  - Spacing (padding, margin)
  - Dimensions (width, height)
  - Borders (style, width, radius, shadow)
  - Effects (opacity, filters)
  - Layout (display, position, flex/grid)
- Change tracking and prompt generation
- Professional dark slate UI with cyan accents
- Compact icon-first floating controls
- Session tracking and status indicators

### Features
- Click any element to edit it
- Real-time visual design adjustments
- Automatic AI code generation
- No manual copy-paste required
- Whitelist system for security
- Drag-and-drop VSIX installation
- Chrome extension with simple setup

---

## Version Guidelines

### Semantic Versioning

We follow [Semantic Versioning](https://semver.org/):

**Format:** `MAJOR.MINOR.PATCH`

- **MAJOR**: Breaking changes (incompatible API changes)
  - Example: Removing features, changing core architecture
  - Increment: 1.0.0 → 2.0.0
  
- **MINOR**: New features (backwards-compatible)
  - Example: Adding new modes, new UI features
  - Increment: 1.0.0 → 1.1.0
  
- **PATCH**: Bug fixes (backwards-compatible)
  - Example: Fixing crashes, UI glitches, performance
  - Increment: 1.0.0 → 1.0.1

### When to Increment

#### MAJOR (X.0.0)
- Removing existing functionality
- Changing API/server endpoints
- Requiring new installation steps
- Breaking compatibility with previous versions

#### MINOR (x.X.0)
- Adding new modes or features
- Adding new UI components
- Adding new keyboard shortcuts
- Adding new configuration options
- Enhancing existing features without breaking changes

#### PATCH (x.x.X)
- Fixing bugs
- Improving performance
- Fixing UI glitches
- Updating documentation
- Security patches
- Small improvements

### Release Checklist

Before releasing a new version:

1. **Update `package.json`**:
   ```json
   "version": "1.0.1"
   ```

2. **Update `CHANGELOG.md`**:
   - Add new version section
   - List all changes under appropriate categories
   - Include date in YYYY-MM-DD format

3. **Compile and test**:
   ```bash
   npm run compile
   npm run package
   ```

4. **Verify VSIX**:
   - Check file size (should be ~1-2 MB)
   - Install locally in Cursor
   - Test activation (should be instant)
   - Test all features

5. **Create distribution**:
   ```bash
   ./create-distribution.sh
   ```

6. **Verify distribution**:
   - Check ZIP filename matches version
   - Check VERSION.txt shows correct version
   - Test installation from distribution package

7. **Commit and tag**:
   ```bash
   git add .
   git commit -m "Release v1.0.1: Fix activation hang"
   git tag v1.0.1
   git push origin main --tags
   ```

8. **Share**:
   - Upload `CodeGenie-for-Cursor-v1.0.1.zip` to your file sharing platform
   - Update Teams/Slack message with new version link
   - Notify team of changes

---

## Current Version: 1.0.4

**Status:** Stable ✅  
**Release Date:** 2024-10-20  
**Package:** `CodeGenie-for-Cursor-v1.0.4.zip` (~1.0 MB)  
**New Feature:** Screenshot Capture 📸


