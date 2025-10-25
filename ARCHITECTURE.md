# Architecture Overview

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER WORKFLOW                            │
└─────────────────────────────────────────────────────────────────┘

1. Developer works on localhost app (http://localhost:3000)
2. Clicks Chrome extension icon → Editor mode ON
3. Clicks any element on the page
4. Types instruction: "Make this button blue"
5. Clicks "Send to Cursor"
6. Cursor Composer opens with full context
7. AI generates the code change
8. Developer applies the change


┌─────────────────────────────────────────────────────────────────┐
│                      COMPONENT DIAGRAM                           │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│  Chrome Browser  │
│  localhost:3000  │
│  ┌────────────┐  │
│  │  Your App  │  │
│  └────────────┘  │
└────────┬─────────┘
         │ User clicks element
         ↓
┌────────────────────────────────────────────┐
│       Chrome Extension                     │
│  ┌──────────────────────────────────────┐ │
│  │  Content Script (content.js)         │ │
│  │  • Highlights elements on hover      │ │
│  │  • Captures click events             │ │
│  │  • Extracts element context          │ │
│  │  • Shows edit dialog                 │ │
│  └──────────────────────────────────────┘ │
│  ┌──────────────────────────────────────┐ │
│  │  Background Script (background.js)   │ │
│  │  • Manages extension state           │ │
│  │  • Health checks                     │ │
│  └──────────────────────────────────────┘ │
└────────┬───────────────────────────────────┘
         │ HTTP POST to localhost:9876/edit
         │ {instruction, elementContext, ...}
         ↓
┌────────────────────────────────────────────┐
│       Cursor Extension                     │
│  ┌──────────────────────────────────────┐ │
│  │  Express Server (extension.ts)       │ │
│  │  • Listens on port 9876              │ │
│  │  • Receives edit requests            │ │
│  │  • Builds context message            │ │
│  │  • Routes: /edit, /health            │ │
│  └──────────────────────────────────────┘ │
│  ┌──────────────────────────────────────┐ │
│  │  Composer Trigger                    │ │
│  │  • Calls VS Code API                 │ │
│  │  • workbench.action.chat.open        │ │
│  │  • No focus stealing                 │ │
│  └──────────────────────────────────────┘ │
└────────┬───────────────────────────────────┘
         │ executeCommand()
         ↓
┌────────────────────────────────────────────┐
│       Cursor AI                            │
│  ┌──────────────────────────────────────┐ │
│  │  Composer                            │ │
│  │  • Receives formatted prompt         │ │
│  │  • Element: button.submit-btn        │ │
│  │  • Current: backgroundColor: red     │ │
│  │  • Request: "Make this button blue"  │ │
│  │  • Generates code change             │ │
│  └──────────────────────────────────────┘ │
└────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│                       DATA FLOW                                  │
└─────────────────────────────────────────────────────────────────┘

Step 1: CAPTURE
├─ User clicks button on localhost page
├─ content.js captures element
└─ Extracts context:
   {
     tagName: "button",
     className: "submit-btn",
     id: "submit",
     textContent: "Submit",
     styles: {
       backgroundColor: "#ef4444",
       color: "#ffffff",
       padding: "12px 24px"
     },
     selector: "button.submit-btn",
     componentName: "SubmitButton"
   }

Step 2: PROMPT
├─ Dialog appears
├─ User types: "Change background to blue"
└─ Auto-submit: ✓ checked

Step 3: SEND
├─ POST http://localhost:9876/edit
└─ Body:
   {
     instruction: "Change background to blue",
     elementContext: { ... },
     filePath: "/src/components/Button.tsx",
     autoSubmit: true
   }

Step 4: PROCESS
├─ Cursor extension receives request
├─ Builds formatted message:
   """
   **Element Context:**
   - Tag: `button`
   - Class: `submit-btn`
   - Styles: { backgroundColor: "#ef4444" }
   - Selector: `button.submit-btn`
   
   Change background to blue
   """
└─ Triggers Composer

Step 5: EXECUTE
├─ Cursor Composer opens (no focus change)
├─ AI processes with full context
├─ Generates code change
└─ User reviews and applies


┌─────────────────────────────────────────────────────────────────┐
│                  TECHNICAL DECISIONS                             │
└─────────────────────────────────────────────────────────────────┘

Q: Why not use Cursor deeplinks directly?
A: Deeplinks always steal focus (like macOS 'open' command).
   Using extension API keeps Cursor in background.

Q: Why HTTP server instead of native messaging?
A: Simpler implementation, easier debugging, works cross-platform.
   Native messaging requires binary manifests.

Q: Why Express.js?
A: Lightweight, well-tested, built-in JSON/CORS support.
   Alternative considered: Node http module (too low-level).

Q: Why content script vs popup for selection?
A: Content script can inject UI directly into page.
   Popup can't access page DOM or inject CSS.

Q: How does React component detection work?
A: Checks for __react internal properties on DOM elements.
   Limitation: May not work with future React versions.

Q: Why not use source maps for file detection?
A: Complex parsing, not always available in dev.
   Future enhancement: Add source map support.


┌─────────────────────────────────────────────────────────────────┐
│                    SECURITY MODEL                                │
└─────────────────────────────────────────────────────────────────┘

Chrome Extension:
├─ Runs ONLY on localhost domains (security)
├─ Content script isolated from extension
├─ No eval() or dangerous APIs
└─ Manifest V3 (modern security)

Cursor Extension:
├─ Server binds to localhost only
├─ No external network access
├─ CORS enabled for localhost
└─ Input validation on all endpoints

Communication:
├─ HTTP (localhost only, not exposed)
├─ No sensitive data transmitted
├─ No authentication needed (local only)
└─ Future: Add auth for remote servers


┌─────────────────────────────────────────────────────────────────┐
│                   EXTENSION POINTS                               │
└─────────────────────────────────────────────────────────────────┘

Want to extend? These are the key functions:

1. getElementContext(element)
   → Add more context types (Vue, Angular, etc.)

2. buildContextMessage(context)
   → Customize how context is formatted for AI

3. guessFilePath()
   → Improve file detection (source maps, build tools)

4. triggerComposer(prompt, autoSubmit)
   → Customize Cursor interaction

5. POST /edit endpoint
   → Add preprocessing, validation, logging


┌─────────────────────────────────────────────────────────────────┐
│                    PERFORMANCE                                   │
└─────────────────────────────────────────────────────────────────┘

Latency breakdown:
├─ Element selection: <10ms (instant)
├─ Context extraction: 20-50ms (getComputedStyle)
├─ HTTP request: 5-10ms (localhost)
├─ Cursor processing: 10-20ms (executeCommand)
└─ Total: ~50-90ms (feels instant)

Memory footprint:
├─ Chrome extension: ~2MB (content + background)
├─ Cursor extension: ~10MB (Express server)
└─ Negligible impact on development

Network:
├─ All traffic is localhost only
├─ No external requests
└─ Typical request: <5KB


┌─────────────────────────────────────────────────────────────────┐
│                  FUTURE ENHANCEMENTS                             │
└─────────────────────────────────────────────────────────────────┘

Phase 2 (Near term):
├─ Source map parsing for accurate file paths
├─ Multi-element selection (lasso tool)
├─ Saved prompt templates
├─ Screenshot attachment to requests
└─ Better framework detection (Vue, Svelte, etc.)

Phase 3 (Medium term):
├─ Figma/Sketch integration
├─ Design token extraction
├─ A/B testing integration
├─ Team collaboration features
└─ Edit history and rollback

Phase 4 (Long term):
├─ Remote server support (with auth)
├─ Cloud sync for prompts
├─ AI-powered suggestions
├─ Automated testing generation
└─ Visual regression detection


┌─────────────────────────────────────────────────────────────────┐
│                       TESTING                                    │
└─────────────────────────────────────────────────────────────────┘

Manual Testing:
├─ Use example-demo.html
├─ Test each element type
└─ Verify context accuracy

Automated Testing (future):
├─ Unit tests: Element context extraction
├─ Integration tests: HTTP endpoint responses
├─ E2E tests: Full workflow simulation
└─ Test frameworks: Jest, Playwright


┌─────────────────────────────────────────────────────────────────┐
│                    DEPLOYMENT                                    │
└─────────────────────────────────────────────────────────────────┘

Cursor Extension:
├─ Package: npm run package
├─ Creates: cursor-visual-editor-1.0.0.vsix
└─ Install: Extensions → Install from VSIX

Chrome Extension:
├─ Dev: Load unpacked (chrome://extensions)
├─ Prod: Publish to Chrome Web Store
└─ Requires: Developer account ($5 one-time)

Distribution:
├─ GitHub Releases (recommended)
├─ VS Code Marketplace (for wider reach)
└─ Chrome Web Store (for public use)


