// CodeGenie for Cursor - Background Script
// Manages extension state and communication

// Default whitelist
function getDefaultWhitelist() {
  return [
    'http://localhost',
    'http://127.0.0.1',
    'http://mmtstaging.quest2travel.org:8000'
  ];
}

// Initialize storage
chrome.runtime.onInstalled.addListener(async () => {
  const { allowedUrls } = await chrome.storage.sync.get(['allowedUrls']);
  
  chrome.storage.sync.set({
    editorEnabled: false,
    cursorPort: 9876,
    allowedUrls: allowedUrls || getDefaultWhitelist()
  });
});

// Handle browser action click (not used when popup is configured)
// The popup.html handles the toggle instead
chrome.action.onClicked.addListener(async (tab) => {
  // This won't fire when popup is configured, but keeping for reference
  const { allowedUrls } = await chrome.storage.sync.get(['allowedUrls']);
  const whitelist = allowedUrls || getDefaultWhitelist();
  
  const isAllowed = whitelist.some(url => tab.url.startsWith(url));
  
  if (!isAllowed) {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icon48.png',
      title: 'CodeGenie for Cursor',
      message: 'This site is not in your whitelist. Add it in extension settings.'
    });
    return;
  }

  // Toggle editor mode
  const response = await chrome.tabs.sendMessage(tab.id, { action: 'toggleEditor' });
  await chrome.storage.sync.set({ editorEnabled: response.enabled });
});

// Listen for keyboard shortcuts
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'toggle-editor') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      // Check whitelist
      const { allowedUrls } = await chrome.storage.sync.get(['allowedUrls']);
      const whitelist = allowedUrls || getDefaultWhitelist();
      const isAllowed = whitelist.some(url => tab.url.startsWith(url));
      
      if (!isAllowed) {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icon48.png',
          title: 'CodeGenie for Cursor',
          message: 'This site is not in your whitelist. Add it in extension settings.'
        });
        return;
      }
      
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'toggleEditor' });
      await chrome.storage.sync.set({ editorEnabled: response.enabled });
    }
  }
});

// Check if Cursor extension server is running
async function checkCursorConnection() {
  try {
    const response = await fetch('http://localhost:9876/health');
    const data = await response.json();
    return data.status === 'ok';
  } catch (error) {
    return false;
  }
}

// Periodically check connection (optional)
setInterval(async () => {
  const isConnected = await checkCursorConnection();
  chrome.storage.sync.set({ cursorConnected: isConnected });
}, 30000); // Check every 30 seconds

