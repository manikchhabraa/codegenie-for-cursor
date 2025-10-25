// Popup script for CodeGenie for Cursor

let isEditorActive = false;
let isDesignModeActive = false;

document.addEventListener('DOMContentLoaded', async () => {
  // Load saved settings
  const settings = await chrome.storage.sync.get(['cursorPort', 'cursorConnected', 'editorEnabled', 'designModeEnabled', 'allowedUrls']);
  document.getElementById('port').value = settings.cursorPort || 9876;
  isEditorActive = settings.editorEnabled || false;
  isDesignModeActive = settings.designModeEnabled || false;

  // Update UI
  updateConnectionStatus(settings.cursorConnected);
  updateToggleState(isEditorActive);
  updateDesignModeToggleState(isDesignModeActive);
  loadWhitelist();
  
  // Check connection status
  checkConnection();
  
  // Toggle switch click
  document.getElementById('toggle-switch').addEventListener('click', toggleEditorMode);
  
  // Design mode toggle switch click
  document.getElementById('design-toggle-switch').addEventListener('click', toggleDesignMode);
  
  // Settings toggle
  document.getElementById('settings-toggle').addEventListener('click', () => {
    const panel = document.getElementById('settings-panel');
    panel.classList.toggle('show');
  });
  
  // Port change (auto-save)
  document.getElementById('port').addEventListener('change', async (e) => {
    const port = parseInt(e.target.value);
    await chrome.storage.sync.set({ cursorPort: port });
    showActivity('Settings saved', 2000);
    checkConnection();
  });
  
  // Add URL button
  document.getElementById('add-url-btn').addEventListener('click', addUrlToWhitelist);
  
  // Add URL on Enter key
  document.getElementById('new-url').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addUrlToWhitelist();
    }
  });
  
  // Listen for background activity
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'processing') {
      showActivity('Sending to Cursor...', 0);
    } else if (request.action === 'success') {
      showActivity('Sent to Cursor!', 2000);
    } else if (request.action === 'error') {
      showActivity('Error: ' + request.message, 3000);
    }
  });
});

async function toggleEditorMode() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // Get whitelist from storage
  const { allowedUrls } = await chrome.storage.sync.get(['allowedUrls']);
  const whitelist = allowedUrls || getDefaultWhitelist();
  
  const isAllowed = whitelist.some(url => tab.url.startsWith(url));
  
  if (!isAllowed) {
    showActivity('This site is not in your whitelist. Add it in settings.', 4000);
    return;
  }
  
  try {
    const response = await chrome.tabs.sendMessage(tab.id, { action: 'toggleEditor' });
    isEditorActive = response.enabled;
    
    // If editor mode was turned ON, turn OFF design mode
    if (isEditorActive) {
      isDesignModeActive = false;
      await chrome.storage.sync.set({ editorEnabled: true, designModeEnabled: false });
      updateDesignModeToggleState(false);
      showActivity('Editor mode activated', 2000);
    } else {
      await chrome.storage.sync.set({ editorEnabled: false });
      showActivity('Editor mode deactivated', 2000);
    }
    
    updateToggleState(isEditorActive);
  } catch (error) {
    console.error('Failed to toggle editor:', error);
    showActivity('Please refresh the page', 3000);
  }
}

function updateToggleState(isActive) {
  const toggleSwitch = document.getElementById('toggle-switch');
  const modeDesc = document.getElementById('mode-desc');
  
  if (isActive) {
    toggleSwitch.classList.add('active');
    modeDesc.textContent = 'Active - Click elements to edit';
    modeDesc.style.color = '#10b981';
  } else {
    toggleSwitch.classList.remove('active');
    modeDesc.textContent = 'Inactive';
    modeDesc.style.color = '#6b7280';
  }
}

async function toggleDesignMode() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // Get whitelist from storage
  const { allowedUrls } = await chrome.storage.sync.get(['allowedUrls']);
  const whitelist = allowedUrls || getDefaultWhitelist();
  
  const isAllowed = whitelist.some(url => tab.url.startsWith(url));
  
  if (!isAllowed) {
    showActivity('This site is not in your whitelist. Add it in settings.', 4000);
    return;
  }
  
  try {
    const response = await chrome.tabs.sendMessage(tab.id, { action: 'toggleDesignMode' });
    isDesignModeActive = response.enabled;
    
    // If design mode was turned ON, turn OFF editor mode
    if (isDesignModeActive) {
      isEditorActive = false;
      await chrome.storage.sync.set({ designModeEnabled: true, editorEnabled: false });
      updateToggleState(false);
      showActivity('Design mode activated', 2000);
    } else {
      await chrome.storage.sync.set({ designModeEnabled: false });
      showActivity('Design mode deactivated', 2000);
    }
    
    updateDesignModeToggleState(isDesignModeActive);
  } catch (error) {
    console.error('Failed to toggle design mode:', error);
    showActivity('Please refresh the page', 3000);
  }
}

function updateDesignModeToggleState(isActive) {
  const toggleSwitch = document.getElementById('design-toggle-switch');
  const modeDesc = document.getElementById('design-mode-desc');
  
  if (isActive) {
    toggleSwitch.classList.add('active');
    modeDesc.textContent = 'Active - Visual styling controls';
    modeDesc.style.color = '#10b981';
  } else {
    toggleSwitch.classList.remove('active');
    modeDesc.textContent = 'Visual styling controls';
    modeDesc.style.color = '#6b7280';
  }
}

function getDefaultWhitelist() {
  return [
    'http://localhost',
    'http://127.0.0.1',
    'http://mmtstaging.quest2travel.org:8000'
  ];
}

async function checkConnection() {
  try {
    const settings = await chrome.storage.sync.get(['cursorPort']);
    const port = settings.cursorPort || 9876;
    
    const response = await fetch(`http://localhost:${port}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000)
    });
    const data = await response.json();
    updateConnectionStatus(data.status === 'ok');
  } catch (error) {
    updateConnectionStatus(false);
  }
}

function updateConnectionStatus(isConnected) {
  const indicator = document.getElementById('status-indicator');
  const statusText = document.getElementById('status-text');
  
  if (isConnected) {
    indicator.classList.add('connected');
    statusText.textContent = 'Connected to Cursor';
  } else {
    indicator.classList.remove('connected');
    statusText.textContent = 'Not connected. Please reload Cursor.';
  }
  
  // Store connection status
  chrome.storage.sync.set({ cursorConnected: isConnected });
}

function showActivity(message, duration = 0) {
  const activityCard = document.getElementById('activity-card');
  const activityText = document.getElementById('activity-text');
  
  activityText.textContent = message;
  activityCard.classList.add('show');
  
  if (duration > 0) {
    setTimeout(() => {
      activityCard.classList.remove('show');
    }, duration);
  }
}

// Auto-refresh connection status every 10 seconds
setInterval(checkConnection, 10000);

// Whitelist Management Functions

function getDefaultWhitelist() {
  return [
    'http://localhost',
    'http://127.0.0.1',
    'http://mmtstaging.quest2travel.org:8000'
  ];
}

async function loadWhitelist() {
  const { allowedUrls } = await chrome.storage.sync.get(['allowedUrls']);
  let whitelist = allowedUrls;
  
  // Initialize with defaults if empty
  if (!whitelist || whitelist.length === 0) {
    whitelist = getDefaultWhitelist();
    await chrome.storage.sync.set({ allowedUrls: whitelist });
  }
  
  renderWhitelist(whitelist);
}

function renderWhitelist(urls) {
  const container = document.getElementById('whitelist-container');
  
  if (!urls || urls.length === 0) {
    container.innerHTML = '<div class="whitelist-empty">No URLs added yet</div>';
    return;
  }
  
  container.innerHTML = urls.map((url, index) => `
    <div class="whitelist-item">
      <div class="whitelist-url" title="${url}">${url}</div>
      <button class="whitelist-remove" data-index="${index}">Remove</button>
    </div>
  `).join('');
  
  // Add remove button listeners
  container.querySelectorAll('.whitelist-remove').forEach(btn => {
    btn.addEventListener('click', () => removeUrlFromWhitelist(parseInt(btn.dataset.index)));
  });
}

async function addUrlToWhitelist() {
  const input = document.getElementById('new-url');
  let url = input.value.trim();
  
  if (!url) {
    showActivity('Please enter a URL', 2000);
    return;
  }
  
  // Validate URL format
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    showActivity('URL must start with http:// or https://', 3000);
    return;
  }
  
  // Remove trailing slash for consistency
  if (url.endsWith('/')) {
    url = url.slice(0, -1);
  }
  
  // Get current whitelist
  const { allowedUrls } = await chrome.storage.sync.get(['allowedUrls']);
  const whitelist = allowedUrls || getDefaultWhitelist();
  
  // Check if already exists
  if (whitelist.includes(url)) {
    showActivity('URL already in whitelist', 2000);
    return;
  }
  
  // Add to whitelist
  whitelist.push(url);
  await chrome.storage.sync.set({ allowedUrls: whitelist });
  
  // Update UI
  renderWhitelist(whitelist);
  input.value = '';
  showActivity('URL added to whitelist', 2000);
}

async function removeUrlFromWhitelist(index) {
  const { allowedUrls } = await chrome.storage.sync.get(['allowedUrls']);
  const whitelist = allowedUrls || getDefaultWhitelist();
  
  // Remove the URL
  whitelist.splice(index, 1);
  await chrome.storage.sync.set({ allowedUrls: whitelist });
  
  // Update UI
  renderWhitelist(whitelist);
  showActivity('URL removed from whitelist', 2000);
}
