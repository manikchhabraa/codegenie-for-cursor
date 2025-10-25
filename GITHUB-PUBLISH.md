# Publishing to GitHub

This repository has been cleaned and prepared for public release on GitHub.

## What Was Cleaned

✅ **Removed sensitive information:**
- Removed private staging URL `http://mmtstaging.quest2travel.org:8000/*` from all manifest files
- Updated publisher name in package.json to `manikchhabraa`

✅ **Removed unnecessary files:**
- Duplicate distribution folders (CodeGenie-Distribution 1-4)
- Old build artifacts (.vsix, .zip files)
- Video files (.mp4)
- Internal documentation (interview questions, team messages)

✅ **Updated .gitignore:**
- Added patterns for build artifacts
- Added video files
- Added distribution folders

✅ **Git initialized:**
- Repository initialized
- Initial commit made with all clean files

## How to Publish to GitHub

### Step 1: Create Repository on GitHub

1. Go to [GitHub](https://github.com/manikchhabraa)
2. Click the "+" icon → "New repository"
3. Enter repository details:
   - **Name:** `codegenie-for-cursor` (or your preferred name)
   - **Description:** "Visual editor for Cursor AI - Click any element on localhost and edit it in Cursor"
   - **Visibility:** Public
   - ❌ **Do NOT** initialize with README (we already have one)
4. Click "Create repository"

### Step 2: Push to GitHub

From your terminal, run these commands:

```bash
cd ~/cursor-visual-editor-extension

# Add remote (replace with your actual repo URL)
git remote add origin https://github.com/manikchhabraa/codegenie-for-cursor.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: Verify

1. Visit your repository on GitHub
2. Verify the README displays correctly
3. Check that no sensitive information is visible
4. Update repository settings:
   - Add topics/tags: `cursor`, `chrome-extension`, `visual-editor`, `ai`, `vscode-extension`
   - Add website link (if you have one)

## Repository Structure

```
codegenie-for-cursor/
├── README.md              # Main documentation
├── package.json           # Node.js dependencies
├── src/                   # Cursor extension source
│   └── extension.ts
├── chrome-extension/      # Chrome extension files
│   ├── manifest.json
│   ├── content.js
│   ├── background.js
│   └── popup.html
└── docs/                  # Additional documentation
```

## Next Steps (Optional)

### Add Repository Badges

Add these to the top of your README.md:

```markdown
![Version](https://img.shields.io/badge/version-1.0.4-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Platform](https://img.shields.io/badge/platform-Cursor%20%7C%20Chrome-lightgrey)
```

### Create a Release

1. Go to your repo → "Releases" → "Create a new release"
2. Tag version: `v1.0.4`
3. Release title: "CodeGenie for Cursor v1.0.4"
4. Description: Copy from CHANGELOG.md
5. Attach compiled .vsix file (compile first with `npm run package`)

### Add GitHub Topics

Go to your repo settings and add these topics:
- `cursor`
- `chrome-extension`
- `visual-editor`
- `vscode-extension`
- `ai-tools`
- `developer-tools`

## Security Notes

✅ All sensitive information has been removed
✅ Only localhost URLs remain in the extension
✅ No API keys, tokens, or credentials in the code
✅ .gitignore prevents future sensitive files from being committed

## License

This project is released under the MIT License (see README.md).

---

**Your repository is now ready to be published! 🚀**

