// CodeGenie for Cursor - Content Script
// Injects visual editing UI and captures element context

let isEditorMode = false;
let isDesignMode = false;
let selectedElement = null;
let highlightOverlay = null;
let promptDialog = null;
let floatingToggle = null;
let designToolbar = null;
let designChanges = {}; // Track all design changes
let html2canvasLoaded = false;

// Load html2canvas library for screenshot capture
function loadHtml2Canvas() {
  return new Promise((resolve, reject) => {
    if (html2canvasLoaded || window.html2canvas) {
      html2canvasLoaded = true;
      resolve(window.html2canvas);
      return;
    }
    
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    script.onload = () => {
      html2canvasLoaded = true;
      resolve(window.html2canvas);
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

// Capture screenshot of current viewport
async function captureScreenshot() {
  try {
    await loadHtml2Canvas();
    
    // Temporarily hide our UI elements
    const elementsToHide = [
      promptDialog,
      floatingToggle,
      highlightOverlay,
      designToolbar
    ].filter(el => el && el.parentNode);
    
    elementsToHide.forEach(el => {
      if (el) el.style.visibility = 'hidden';
    });
    
    // Capture screenshot
    const canvas = await window.html2canvas(document.body, {
      allowTaint: true,
      useCORS: true,
      logging: false,
      width: window.innerWidth,
      height: window.innerHeight,
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight,
      x: window.scrollX,
      y: window.scrollY
    });
    
    // Restore UI elements
    elementsToHide.forEach(el => {
      if (el) el.style.visibility = 'visible';
    });
    
    // Convert to base64
    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Screenshot capture failed:', error);
    throw new Error('Failed to capture screenshot. Please try again.');
  }
}

// Check if current site is whitelisted before initializing
async function checkAndInitialize() {
  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAndInitialize);
    return;
  }
  
  const { allowedUrls } = await chrome.storage.sync.get(['allowedUrls']);
  const whitelist = allowedUrls || [
    'http://localhost',
    'http://127.0.0.1',
    'http://mmtstaging.quest2travel.org:8000'
  ];
  
  const currentUrl = window.location.href;
  const isWhitelisted = whitelist.some(url => currentUrl.startsWith(url));
  
  if (!isWhitelisted) {
    console.log('CodeGenie: Site not whitelisted, extension inactive');
    return;
  }
  
  console.log('✅ CodeGenie: Site whitelisted, initializing...');
  
  // Ensure body exists before creating floating toggle
  if (!document.body) {
    setTimeout(checkAndInitialize, 100);
    return;
  }
  
  // Site is whitelisted, proceed with initialization
  createFloatingToggle();
  console.log('✅ CodeGenie: Floating toggle created and visible');
  
  const { editorEnabled, designModeEnabled } = await chrome.storage.sync.get(['editorEnabled', 'designModeEnabled']);
  if (editorEnabled) {
    enableEditorMode();
  } else if (designModeEnabled) {
    enableDesignMode();
  }
}

// Initialize on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', checkAndInitialize);
} else {
  checkAndInitialize();
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggleEditor') {
    if (isEditorMode) {
      disableEditorMode();
    } else {
      // If design mode is active, turn it off first
      if (isDesignMode) {
        disableDesignMode();
      }
      enableEditorMode();
    }
    sendResponse({ enabled: isEditorMode });
  } else if (request.action === 'toggleDesignMode') {
    if (isDesignMode) {
      disableDesignMode();
    } else {
      // If editor mode is active, turn it off first
      if (isEditorMode) {
        disableEditorMode();
      }
      enableDesignMode();
    }
    sendResponse({ enabled: isDesignMode });
  }
  return true;
});

// Global ESC key handler
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    // First priority: Close design toolbar if open
    if (designToolbar && designToolbar.parentNode) {
      disableDesignMode();
      chrome.storage.sync.set({ designModeEnabled: false });
      showNotification('Design Mode closed - Press Alt+Shift+C to reactivate', 'info');
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    
    // Second priority: Close dialog if open
    if (promptDialog && promptDialog.parentNode) {
      closePromptDialog();
      showNotification('Dialog closed - Press ESC again to exit editor mode', 'info');
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    
    // Third priority: Disable editor mode if active
    if (isEditorMode) {
      disableEditorMode();
      chrome.storage.sync.set({ editorEnabled: false });
      showNotification('CodeGenie deactivated - Press Alt+Shift+C to reactivate', 'info');
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    
    // Fourth priority: Disable design mode if active (but toolbar closed)
    if (isDesignMode) {
      disableDesignMode();
      chrome.storage.sync.set({ designModeEnabled: false });
      showNotification('Design Mode deactivated - Press Alt+Shift+C to reactivate', 'info');
      event.preventDefault();
      event.stopPropagation();
    }
  }
}, true);

function createFloatingToggle() {
  if (floatingToggle) return;
  
  floatingToggle = document.createElement('div');
  floatingToggle.id = 'cursor-floating-toggle';
  floatingToggle.innerHTML = `
    <div class="cursor-toggle-container">
      <div class="cursor-toggle-drag-handle">
        <svg width="16" height="4" viewBox="0 0 16 4" fill="none">
          <circle cx="2" cy="2" r="1.5" fill="currentColor" opacity="0.4"/>
          <circle cx="8" cy="2" r="1.5" fill="currentColor" opacity="0.4"/>
          <circle cx="14" cy="2" r="1.5" fill="currentColor" opacity="0.4"/>
        </svg>
      </div>
      <div class="cursor-toggle-buttons">
        <div class="cursor-toggle-button" id="cursor-toggle-btn" data-tooltip="Edit Mode (Alt+Shift+C)">
          <div class="cursor-toggle-status-dot" id="cursor-toggle-dot"></div>
          <div class="cursor-toggle-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </div>
          <div class="cursor-toggle-content">
            <div class="cursor-toggle-label">Edit</div>
            <div class="cursor-toggle-status" id="cursor-toggle-status">OFF</div>
          </div>
        </div>
        <div class="cursor-toggle-button" id="cursor-design-btn" data-tooltip="Design Mode">
          <div class="cursor-toggle-status-dot" id="cursor-design-dot"></div>
          <div class="cursor-toggle-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 19l7-7 3 3-7 7-3-3z"></path>
              <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path>
              <path d="M2 2l7.586 7.586"></path>
              <circle cx="11" cy="11" r="2"></circle>
            </svg>
          </div>
          <div class="cursor-toggle-content">
            <div class="cursor-toggle-label">Design</div>
            <div class="cursor-toggle-status" id="cursor-design-status">OFF</div>
          </div>
        </div>
        <div class="cursor-toggle-button" id="cursor-chat-btn" data-tooltip="AI Chat (Cmd/Ctrl+K)">
          <div class="cursor-toggle-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              <path d="M8 10h.01M12 10h.01M16 10h.01"></path>
            </svg>
          </div>
          <div class="cursor-toggle-content">
            <div class="cursor-toggle-label">Chat</div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(floatingToggle);
  
  // Make it draggable
  makeDraggable(floatingToggle);
  
  // Add click handlers
  const toggleBtn = document.getElementById('cursor-toggle-btn');
  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleEditorModeFromFloating();
  });
  
  const designBtn = document.getElementById('cursor-design-btn');
  designBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDesignMode();
  });
  
  const chatBtn = document.getElementById('cursor-chat-btn');
  chatBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openGeneralChat();
  });
  
  // Update initial state
  updateFloatingToggleState();
}

function makeDraggable(element) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  let isDragging = false;
  
  element.onmousedown = dragMouseDown;
  
  function dragMouseDown(e) {
    // Only allow dragging from the element itself, not from button
    if (e.target.closest('.cursor-toggle-button')) {
      return;
    }
    
    e.preventDefault();
    isDragging = true;
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
  }
  
  function elementDrag(e) {
    if (!isDragging) return;
    e.preventDefault();
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    element.style.top = (element.offsetTop - pos2) + "px";
    element.style.left = (element.offsetLeft - pos1) + "px";
    element.style.bottom = 'auto';
    element.style.right = 'auto';
  }
  
  function closeDragElement() {
    isDragging = false;
    document.onmouseup = null;
    document.onmousemove = null;
  }
}

function toggleEditorModeFromFloating() {
  if (isEditorMode) {
    disableEditorMode();
    chrome.storage.sync.set({ editorEnabled: false });
  } else {
    // If design mode is active, turn it off first
    if (isDesignMode) {
      disableDesignMode();
    }
    enableEditorMode();
    chrome.storage.sync.set({ editorEnabled: true, designModeEnabled: false });
  }
  
  // Update toggle state
  updateFloatingToggleState();
}

function updateFloatingToggleState() {
  if (!floatingToggle) return;
  
  const statusEl = document.getElementById('cursor-toggle-status');
  const toggleBtn = document.getElementById('cursor-toggle-btn');
  const designStatusEl = document.getElementById('cursor-design-status');
  const designBtn = document.getElementById('cursor-design-btn');
  
  if (isEditorMode) {
    toggleBtn.classList.add('active');
    statusEl.textContent = 'ON';
  } else {
    toggleBtn.classList.remove('active');
    statusEl.textContent = 'OFF';
  }
  
  if (isDesignMode) {
    designBtn.classList.add('active');
    designStatusEl.textContent = 'ON';
  } else {
    designBtn.classList.remove('active');
    designStatusEl.textContent = 'OFF';
  }
}

function enableEditorMode() {
  // Turn off design mode if it's on
  if (isDesignMode) {
    disableDesignMode();
  }
  
  isEditorMode = true;
  document.body.style.cursor = 'crosshair';
  
  // Create notification
  showNotification('CodeGenie activated! Click any element to grant your wish.');
  
  // Add event listeners
  document.addEventListener('click', handleElementClick, true);
  document.addEventListener('mouseover', handleMouseOver, true);
  document.addEventListener('mouseout', handleMouseOut, true);
  
  // Create highlight overlay
  if (!highlightOverlay) {
    highlightOverlay = document.createElement('div');
    highlightOverlay.id = 'cursor-editor-highlight';
    document.body.appendChild(highlightOverlay);
  }
  
  // Update floating toggle
  updateFloatingToggleState();
}

function disableEditorMode() {
  isEditorMode = false;
  document.body.style.cursor = 'default';
  
  // Remove event listeners
  document.removeEventListener('click', handleElementClick, true);
  document.removeEventListener('mouseover', handleMouseOver, true);
  document.removeEventListener('mouseout', handleMouseOut, true);
  
  // Remove overlays
  if (highlightOverlay && highlightOverlay.parentNode) {
    highlightOverlay.parentNode.removeChild(highlightOverlay);
    highlightOverlay = null;
  }
  
  if (promptDialog && promptDialog.parentNode) {
    promptDialog.parentNode.removeChild(promptDialog);
    promptDialog = null;
  }
  
  selectedElement = null;
  
  // Update floating toggle
  updateFloatingToggleState();
}

// Design Mode Functions
function toggleDesignMode() {
  if (isDesignMode) {
    disableDesignMode();
  } else {
    enableDesignMode();
  }
  updateFloatingToggleState();
}

function enableDesignMode() {
  // Turn off editor mode if it's on
  if (isEditorMode) {
    disableEditorMode();
  }
  
  isDesignMode = true;
  document.body.style.cursor = 'crosshair';
  
  showNotification('Design Mode activated! Click element to style it visually.');
  
  // Add event listeners for design mode
  document.addEventListener('click', handleDesignClick, true);
  document.addEventListener('mouseover', handleDesignHover, true);
  document.addEventListener('mouseout', handleMouseOut, true);
  window.addEventListener('scroll', updateDesignHighlight, true);
  window.addEventListener('resize', updateDesignHighlight);
  
  // Create highlight overlay
  if (!highlightOverlay) {
    highlightOverlay = document.createElement('div');
    highlightOverlay.id = 'cursor-editor-highlight';
    document.body.appendChild(highlightOverlay);
  }
  
  // Update storage
  chrome.storage.sync.set({ designModeEnabled: true, editorEnabled: false });
  
  // Update floating toggle
  updateFloatingToggleState();
}

function disableDesignMode() {
  isDesignMode = false;
  document.body.style.cursor = 'default';
  
  // Remove event listeners
  document.removeEventListener('click', handleDesignClick, true);
  document.removeEventListener('mouseover', handleDesignHover, true);
  document.removeEventListener('mouseout', handleMouseOut, true);
  window.removeEventListener('scroll', updateDesignHighlight, true);
  window.removeEventListener('resize', updateDesignHighlight);
  
  // Close design toolbar if open
  if (designToolbar && designToolbar.parentNode) {
    designToolbar.parentNode.removeChild(designToolbar);
    designToolbar = null;
  }
  
  // Remove overlays
  if (highlightOverlay && highlightOverlay.parentNode) {
    highlightOverlay.parentNode.removeChild(highlightOverlay);
    highlightOverlay = null;
  }
  
  selectedElement = null;
  designChanges = {};
  
  // Update storage
  chrome.storage.sync.set({ designModeEnabled: false });
  
  // Update floating toggle
  updateFloatingToggleState();
}

function handleDesignHover(event) {
  if (!isDesignMode || designToolbar) return;
  
  // Ignore hover on our own UI elements
  if (event.target === highlightOverlay || 
      (floatingToggle && floatingToggle.contains(event.target))) {
    return;
  }
  
  event.stopPropagation();
  const element = event.target;
  
  // Highlight the element
  const rect = element.getBoundingClientRect();
  highlightOverlay.style.display = 'block';
  highlightOverlay.style.left = rect.left + window.scrollX + 'px';
  highlightOverlay.style.top = rect.top + window.scrollY + 'px';
  highlightOverlay.style.width = rect.width + 'px';
  highlightOverlay.style.height = rect.height + 'px';
}

function handleDesignClick(event) {
  if (!isDesignMode) return;
  
  // Ignore clicks on our own UI
  if (event.target === highlightOverlay || 
      (floatingToggle && floatingToggle.contains(event.target)) ||
      (designToolbar && designToolbar.contains(event.target))) {
    return;
  }
  
  event.preventDefault();
  event.stopPropagation();
  
  selectedElement = event.target;
  
  // Update highlight to show the newly selected element
  updateDesignHighlight();
  
  showDesignToolbar(selectedElement);
}

// Update highlight position for selected element (on scroll/resize)
function updateDesignHighlight() {
  if (!isDesignMode || !selectedElement || !highlightOverlay) return;
  
  const rect = selectedElement.getBoundingClientRect();
  highlightOverlay.style.display = 'block';
  highlightOverlay.style.left = rect.left + window.scrollX + 'px';
  highlightOverlay.style.top = rect.top + window.scrollY + 'px';
  highlightOverlay.style.width = rect.width + 'px';
  highlightOverlay.style.height = rect.height + 'px';
}

function handleMouseOver(event) {
  if (!isEditorMode || promptDialog) return;
  
  // Ignore hover on the highlight overlay itself
  if (event.target === highlightOverlay) {
    return;
  }
  
  // Ignore hover on the floating toggle
  if (floatingToggle && (event.target === floatingToggle || floatingToggle.contains(event.target))) {
    return;
  }
  
  event.stopPropagation();
  const element = event.target;
  
  // Highlight the element
  const rect = element.getBoundingClientRect();
  highlightOverlay.style.display = 'block';
  highlightOverlay.style.left = `${rect.left + window.scrollX}px`;
  highlightOverlay.style.top = `${rect.top + window.scrollY}px`;
  highlightOverlay.style.width = `${rect.width}px`;
  highlightOverlay.style.height = `${rect.height}px`;
}

function handleMouseOut(event) {
  if (!isEditorMode || promptDialog) return;
  highlightOverlay.style.display = 'none';
}

// Open general chat dialog (no element context)
function openGeneralChat() {
  // Close any existing dialog
  if (promptDialog && promptDialog.parentNode) {
    promptDialog.parentNode.removeChild(promptDialog);
    promptDialog = null;
  }
  
  // Create general chat dialog
  promptDialog = document.createElement('div');
  promptDialog.id = 'cursor-editor-dialog';
  promptDialog.innerHTML = `
    <div class="cursor-editor-dialog-content">
      <div class="cursor-editor-dialog-header">
        <div class="cursor-editor-header-left">
          <div class="cursor-editor-title-section">
            <h3>CodeGenie for Cursor</h3>
            <div class="cursor-editor-subtitle">General AI Assistant</div>
          </div>
        </div>
        <button class="cursor-editor-close" id="cursor-editor-close">×</button>
      </div>
      
      <div class="cursor-editor-model-bar">
        <div class="cursor-editor-model-info">
          <span class="cursor-editor-model-badge">AI</span>
          <span class="cursor-editor-model-text">Powered by <strong>Cursor AI</strong></span>
        </div>
      </div>
      
      <div class="cursor-editor-dialog-body">
        <div class="cursor-editor-progress" id="cursor-editor-progress" style="display: none;">
          <div class="cursor-editor-progress-bar">
            <div class="cursor-editor-progress-fill"></div>
          </div>
          <div class="cursor-editor-progress-text" id="cursor-editor-progress-text">Sending to Cursor...</div>
        </div>
        
        <textarea 
          id="cursor-editor-instruction" 
          placeholder="Ask me anything about your code...&#10;&#10;Examples:&#10;• Create a new component for user authentication&#10;• Add a footer with social media links&#10;• Refactor this page to use TypeScript&#10;• Add form validation&#10;• Create a responsive navigation menu&#10;• Fix any console errors"
          rows="6"
        ></textarea>
        
        <div class="cursor-editor-quick-actions">
          <div class="cursor-editor-quick-label">Quick Actions</div>
          <div class="cursor-editor-quick-buttons">
            <button class="cursor-editor-quick-btn" data-text="Create a new component for ">New Component</button>
            <button class="cursor-editor-quick-btn" data-text="Add a section with ">Add Section</button>
            <button class="cursor-editor-quick-btn" data-text="Create a form with fields for ">Create Form</button>
            <button class="cursor-editor-quick-btn" data-text="Add navigation menu with ">Add Navigation</button>
            <button class="cursor-editor-quick-btn" data-text="Add footer with ">Add Footer</button>
            <button class="cursor-editor-quick-btn" data-text="Create a modal popup for ">Create Modal</button>
            <button class="cursor-editor-quick-btn" data-text="Add responsive design for ">Make Responsive</button>
            <button class="cursor-editor-quick-btn" data-text="Fix all console errors">Fix Errors</button>
            <button class="cursor-editor-quick-btn" data-text="Add accessibility features">Accessibility</button>
            <button class="cursor-editor-quick-btn" data-text="Optimize performance by ">Optimize</button>
            <button class="cursor-editor-quick-btn" data-text="Add animations to ">Add Animations</button>
            <button class="cursor-editor-quick-btn" data-text="Refactor code to use ">Refactor</button>
          </div>
        </div>
      </div>
      
      <div class="cursor-editor-dialog-footer">
        <div class="cursor-editor-footer-left">
          <label class="cursor-editor-checkbox">
            <input type="checkbox" id="cursor-editor-autosubmit" checked>
            <span>Auto-submit & apply</span>
          </label>
          <label class="cursor-editor-checkbox" style="margin-left: 12px;">
            <input type="checkbox" id="cursor-editor-screenshot">
            <span>📸 Include screenshot</span>
          </label>
        </div>
        <div class="cursor-editor-footer-right">
          <button class="cursor-editor-btn cursor-editor-btn-secondary" id="cursor-editor-cancel">Cancel</button>
          <button class="cursor-editor-btn cursor-editor-btn-primary" id="cursor-editor-submit">
            <span>Send to Cursor</span>
          </button>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(promptDialog);
  
  // Focus on textarea
  const textarea = document.getElementById('cursor-editor-instruction');
  textarea.focus();
  
  // Event listeners
  document.getElementById('cursor-editor-close').addEventListener('click', closePromptDialog);
  document.getElementById('cursor-editor-cancel').addEventListener('click', closePromptDialog);
  document.getElementById('cursor-editor-submit').addEventListener('click', submitGeneralChat);
  
  // Quick action buttons
  document.querySelectorAll('.cursor-editor-quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-text');
      textarea.value = text;
      textarea.focus();
      // Position cursor at end
      textarea.setSelectionRange(text.length, text.length);
    });
  });
  
  // Submit on Cmd/Ctrl + Enter
  textarea.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      submitGeneralChat();
    }
  });
}

function handleElementClick(event) {
  if (!isEditorMode) return;
  
  // Ignore clicks on the dialog itself or its children
  if (promptDialog && (event.target === promptDialog || promptDialog.contains(event.target))) {
    return;
  }
  
  // Ignore clicks on the highlight overlay
  if (event.target === highlightOverlay) {
    return;
  }
  
  // Ignore clicks on the floating toggle
  if (floatingToggle && (event.target === floatingToggle || floatingToggle.contains(event.target))) {
    return;
  }
  
  event.preventDefault();
  event.stopPropagation();
  
  selectedElement = event.target;
  
  // Hide highlight
  highlightOverlay.style.display = 'none';
  
  // Show prompt dialog
  showPromptDialog();
}

function showPromptDialog() {
  // Create dialog overlay
  promptDialog = document.createElement('div');
  promptDialog.id = 'cursor-editor-dialog';
  promptDialog.innerHTML = `
    <div class="cursor-editor-dialog-content">
      <div class="cursor-editor-dialog-header">
        <div class="cursor-editor-header-left">
          <div class="cursor-editor-title-section">
            <h3>CodeGenie for Cursor</h3>
            <div class="cursor-editor-subtitle">Selected: <code>${getElementDescription(selectedElement)}</code></div>
          </div>
        </div>
        <button class="cursor-editor-close" id="cursor-editor-close">×</button>
      </div>
      
      <div class="cursor-editor-model-bar">
        <div class="cursor-editor-model-info">
          <span class="cursor-editor-model-badge">AI</span>
          <span class="cursor-editor-model-text">Powered by <strong>Cursor AI</strong></span>
        </div>
      </div>
      
      <div class="cursor-editor-dialog-body">
        <div class="cursor-editor-progress" id="cursor-editor-progress" style="display: none;">
          <div class="cursor-editor-progress-bar">
            <div class="cursor-editor-progress-fill"></div>
          </div>
          <div class="cursor-editor-progress-text" id="cursor-editor-progress-text">Sending to Cursor...</div>
        </div>
        
        <textarea 
          id="cursor-editor-instruction" 
          placeholder="Describe what you want to change...&#10;&#10;Examples:&#10;• Change background to blue&#10;• Make text bigger and bold&#10;• Add 20px padding&#10;• Remove this element"
          rows="6"
        ></textarea>
        
        <div class="cursor-editor-quick-actions">
          <div class="cursor-editor-quick-label">Quick Actions</div>
          <div class="cursor-editor-quick-buttons">
            <button class="cursor-editor-quick-btn" data-text="Change background color to ">Background Color</button>
            <button class="cursor-editor-quick-btn" data-text="Change text color to ">Text Color</button>
            <button class="cursor-editor-quick-btn" data-text="Make the text ">Text Style</button>
            <button class="cursor-editor-quick-btn" data-text="Center this element">Center Element</button>
            <button class="cursor-editor-quick-btn" data-text="Add padding of ">Add Padding</button>
            <button class="cursor-editor-quick-btn" data-text="Add margin of ">Add Margin</button>
            <button class="cursor-editor-quick-btn" data-text="Make font size ">Font Size</button>
            <button class="cursor-editor-quick-btn" data-text="Add border with ">Add Border</button>
            <button class="cursor-editor-quick-btn" data-text="Change width to ">Change Width</button>
            <button class="cursor-editor-quick-btn" data-text="Change height to ">Change Height</button>
            <button class="cursor-editor-quick-btn" data-text="Hide this element">Hide Element</button>
            <button class="cursor-editor-quick-btn" data-text="Remove this element">Remove Element</button>
          </div>
        </div>
      </div>
      
      <div class="cursor-editor-dialog-footer">
        <div class="cursor-editor-footer-left">
          <label class="cursor-editor-checkbox">
            <input type="checkbox" id="cursor-editor-autosubmit" checked>
            <span>Auto-submit & apply</span>
          </label>
          <label class="cursor-editor-checkbox" style="margin-left: 12px;">
            <input type="checkbox" id="cursor-editor-screenshot">
            <span>📸 Include screenshot</span>
          </label>
        </div>
        <div class="cursor-editor-footer-right">
          <button class="cursor-editor-btn cursor-editor-btn-secondary" id="cursor-editor-cancel">Cancel</button>
          <button class="cursor-editor-btn cursor-editor-btn-primary" id="cursor-editor-submit">
            <span>Send to Cursor</span>
          </button>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(promptDialog);
  
  // Focus on textarea
  const textarea = document.getElementById('cursor-editor-instruction');
  textarea.focus();
  
  // Event listeners
  document.getElementById('cursor-editor-close').addEventListener('click', closePromptDialog);
  document.getElementById('cursor-editor-cancel').addEventListener('click', closePromptDialog);
  document.getElementById('cursor-editor-submit').addEventListener('click', submitTooCursor);
  
  // Quick action buttons
  document.querySelectorAll('.cursor-editor-quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-text');
      textarea.value = text;
      textarea.focus();
      // Position cursor at end
      textarea.setSelectionRange(text.length, text.length);
    });
  });
  
  // Submit on Cmd/Ctrl + Enter
  textarea.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      submitTooCursor();
    }
  });
}

function closePromptDialog() {
  if (promptDialog && promptDialog.parentNode) {
    promptDialog.parentNode.removeChild(promptDialog);
    promptDialog = null;
  }
  selectedElement = null;
}

async function submitGeneralChat() {
  const instruction = document.getElementById('cursor-editor-instruction').value.trim();
  const autoSubmit = document.getElementById('cursor-editor-autosubmit').checked;
  const includeScreenshot = document.getElementById('cursor-editor-screenshot').checked;
  
  if (!instruction) {
    updateProgress('Please enter an instruction', true);
    return;
  }
  
  // Show progress
  showProgress();
  updateProgress('Preparing request...', false);
  
  // Disable button
  const submitBtn = document.getElementById('cursor-editor-submit');
  submitBtn.disabled = true;
  submitBtn.style.opacity = '0.6';
  
  try {
    let screenshot = null;
    
    // Capture screenshot if requested
    if (includeScreenshot) {
      try {
        updateProgress('Capturing screenshot...', false);
        screenshot = await captureScreenshot();
        updateProgress('Screenshot captured, sending to Cursor...', false);
      } catch (error) {
        console.error('Screenshot failed:', error);
        updateProgress('Screenshot failed, continuing without it...', false);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // Notify popup that we're processing
    chrome.runtime.sendMessage({ action: 'processing' });
    
    updateProgress('Sending to Cursor...', false);
    
    // Send general chat request to Cursor via local server (no element context)
    const response = await fetch('http://localhost:9876/edit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        instruction,
        elementContext: null, // No element context for general chat
        filePath: guessFilePath(),
        autoSubmit,
        isGeneralChat: true, // Flag to indicate this is a general chat request
        pageUrl: window.location.href, // Include URL for workspace detection
        screenshot: screenshot // Include screenshot if captured
      })
    });
    
    updateProgress('Processing response...', false);
    
    const result = await response.json();
    
    if (result.success) {
      updateProgress('Successfully sent to Cursor! AI is processing...', false);
      setTimeout(() => {
        showNotification('Request sent to Cursor', 'success');
        chrome.runtime.sendMessage({ action: 'success' });
        closePromptDialog();
      }, 1500);
    } else {
      throw new Error(result.error || 'Unknown error');
    }
  } catch (error) {
    console.error('Failed to send to Cursor:', error);
    updateProgress(`Error: ${error.message}`, true);
    showNotification(`Error: ${error.message}. Make sure Cursor extension is running.`, 'error');
    chrome.runtime.sendMessage({ action: 'error', message: error.message });
    
    // Re-enable button
    submitBtn.disabled = false;
    submitBtn.style.opacity = '1';
    
    // Hide progress after 3 seconds
    setTimeout(() => hideProgress(), 3000);
  }
}

async function submitTooCursor() {
  const instruction = document.getElementById('cursor-editor-instruction').value.trim();
  const autoSubmit = document.getElementById('cursor-editor-autosubmit').checked;
  const includeScreenshot = document.getElementById('cursor-editor-screenshot').checked;
  
  if (!instruction) {
    updateProgress('Please enter an instruction', true);
    return;
  }
  
  // Gather element context
  const elementContext = getElementContext(selectedElement);
  
  // Show progress
  showProgress();
  updateProgress('Preparing request...', false);
  
  // Disable button
  const submitBtn = document.getElementById('cursor-editor-submit');
  submitBtn.disabled = true;
  submitBtn.style.opacity = '0.6';
  
  try {
    let screenshot = null;
    
    // Capture screenshot if requested
    if (includeScreenshot) {
      try {
        updateProgress('Capturing screenshot...', false);
        screenshot = await captureScreenshot();
        updateProgress('Screenshot captured, sending to Cursor...', false);
      } catch (error) {
        console.error('Screenshot failed:', error);
        updateProgress('Screenshot failed, continuing without it...', false);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // Notify popup that we're processing
    chrome.runtime.sendMessage({ action: 'processing' });
    
    updateProgress('Sending to Cursor...', false);
    
    // Send to Cursor via local server
    const response = await fetch('http://localhost:9876/edit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        instruction,
        elementContext,
        filePath: guessFilePath(),
        autoSubmit,
        pageUrl: window.location.href, // Include URL for workspace detection
        screenshot: screenshot // Include screenshot if captured
      })
    });
    
    updateProgress('Processing response...', false);
    
    const result = await response.json();
    
    if (result.success) {
      updateProgress('Successfully sent to Cursor! AI is processing...', false);
      setTimeout(() => {
        showNotification('Edit request sent to Cursor', 'success');
        chrome.runtime.sendMessage({ action: 'success' });
        closePromptDialog();
      }, 1500);
    } else {
      throw new Error(result.error || 'Unknown error');
    }
  } catch (error) {
    console.error('Failed to send to Cursor:', error);
    updateProgress(`Error: ${error.message}`, true);
    showNotification(`Error: ${error.message}. Make sure Cursor extension is running.`, 'error');
    chrome.runtime.sendMessage({ action: 'error', message: error.message });
    
    // Re-enable button
    submitBtn.disabled = false;
    submitBtn.style.opacity = '1';
    
    // Hide progress after 3 seconds
    setTimeout(() => hideProgress(), 3000);
  }
}

function showProgress() {
  const progressEl = document.getElementById('cursor-editor-progress');
  if (progressEl) {
    progressEl.style.display = 'block';
  }
}

function hideProgress() {
  const progressEl = document.getElementById('cursor-editor-progress');
  if (progressEl) {
    progressEl.style.display = 'none';
  }
}

function updateProgress(text, isError = false) {
  const progressText = document.getElementById('cursor-editor-progress-text');
  if (progressText) {
    progressText.textContent = text;
    progressText.style.color = isError ? '#ef4444' : '#6b7280';
  }
}

function getElementContext(element) {
  const rect = element.getBoundingClientRect();
  const styles = window.getComputedStyle(element);
  
  return {
    tagName: element.tagName.toLowerCase(),
    id: element.id || null,
    className: element.className || null,
    textContent: element.textContent?.trim().substring(0, 200) || null,
    selector: getCssSelector(element),
    attributes: getRelevantAttributes(element),
    styles: {
      color: styles.color,
      backgroundColor: styles.backgroundColor,
      fontSize: styles.fontSize,
      fontWeight: styles.fontWeight,
      padding: styles.padding,
      margin: styles.margin,
      display: styles.display,
      position: styles.position
    },
    dimensions: {
      width: rect.width,
      height: rect.height
    },
    componentName: findReactComponentName(element)
  };
}

function getCssSelector(element) {
  if (element.id) {
    return `#${element.id}`;
  }
  
  if (element.className && typeof element.className === 'string') {
    const classes = element.className.split(' ').filter(c => c).join('.');
    if (classes) {
      return `${element.tagName.toLowerCase()}.${classes}`;
    }
  }
  
  // Fallback to tag name
  return element.tagName.toLowerCase();
}

function getRelevantAttributes(element) {
  const attrs = {};
  const relevantAttrs = ['href', 'src', 'alt', 'title', 'placeholder', 'value', 'type', 'name'];
  
  relevantAttrs.forEach(attr => {
    if (element.hasAttribute(attr)) {
      attrs[attr] = element.getAttribute(attr);
    }
  });
  
  return attrs;
}

function findReactComponentName(element) {
  // Try to find React component name (works for React DevTools)
  for (const key in element) {
    if (key.startsWith('__react')) {
      const internalInstance = element[key];
      if (internalInstance?.type?.name) {
        return internalInstance.type.name;
      }
      if (internalInstance?.elementType?.name) {
        return internalInstance.elementType.name;
      }
    }
  }
  return null;
}

function getElementDescription(element) {
  let desc = element.tagName.toLowerCase();
  if (element.id) desc += `#${element.id}`;
  if (element.className && typeof element.className === 'string') {
    const classes = element.className.split(' ').filter(c => c).slice(0, 2).join('.');
    if (classes) desc += `.${classes}`;
  }
  return desc;
}

function guessFilePath() {
  // Try to guess file path from stack traces or source maps
  // This is a simplified version - could be enhanced
  const scripts = Array.from(document.querySelectorAll('script[src]'));
  const localScripts = scripts
    .map(s => s.getAttribute('src'))
    .filter(src => src && src.startsWith('/'));
  
  return localScripts.length > 0 ? localScripts[0] : null;
}

// Design Toolbar UI
function showDesignToolbar(element) {
  // Close existing toolbar
  if (designToolbar && designToolbar.parentNode) {
    designToolbar.parentNode.removeChild(designToolbar);
  }
  
  // Get computed styles
  const computedStyle = window.getComputedStyle(element);
  
  // Initialize changes for this element
  const selector = getElementSelector(element);
  if (!designChanges[selector]) {
    designChanges[selector] = {
      element: element,
      originalStyles: {},
      newStyles: {}
    };
  }
  
  // Create toolbar
  designToolbar = document.createElement('div');
  designToolbar.id = 'cursor-design-toolbar';
  designToolbar.innerHTML = `
    <div class="design-toolbar-content">
      <div class="design-toolbar-header">
        <h3>Design Mode - Advanced Controls</h3>
        <div class="design-element-info">${getElementDescription(element)}</div>
        <button class="design-toolbar-close" id="design-close-btn">×</button>
      </div>
      
      <div class="design-toolbar-body">
        <!-- Dimensions Section -->
        <div class="design-section">
          <div class="design-section-title">Dimensions</div>
          <div class="design-control-group">
            <label class="design-control-label">Width: <span id="design-width-value">${computedStyle.width}</span></label>
            <input type="range" id="design-width" class="design-slider" min="0" max="1000" value="${parseInt(computedStyle.width) || 0}" step="10">
          </div>
          <div class="design-control-group">
            <label class="design-control-label">Height: <span id="design-height-value">${computedStyle.height}</span></label>
            <input type="range" id="design-height" class="design-slider" min="0" max="1000" value="${parseInt(computedStyle.height) || 0}" step="10">
          </div>
          <div class="design-control-group">
            <label class="design-control-label">Max Width: <span id="design-maxwidth-value">${computedStyle.maxWidth}</span></label>
            <input type="range" id="design-maxwidth" class="design-slider" min="0" max="1920" value="${parseInt(computedStyle.maxWidth) || 0}" step="10">
          </div>
        </div>
        
        <!-- Colors Section -->
        <div class="design-section">
          <div class="design-section-title">Colors & Opacity</div>
          <div class="design-control-group">
            <label class="design-control-label">Background</label>
            <div class="design-color-input-group">
              <input type="color" id="design-bg-color" class="design-color-picker" value="${rgbToHex(computedStyle.backgroundColor)}">
              <input type="text" id="design-bg-color-text" class="design-color-text" value="${computedStyle.backgroundColor}">
            </div>
          </div>
          <div class="design-control-group">
            <label class="design-control-label">Text Color</label>
            <div class="design-color-input-group">
              <input type="color" id="design-text-color" class="design-color-picker" value="${rgbToHex(computedStyle.color)}">
              <input type="text" id="design-text-color-text" class="design-color-text" value="${computedStyle.color}">
            </div>
          </div>
          <div class="design-control-group">
            <label class="design-control-label">Opacity: <span id="design-opacity-value">${computedStyle.opacity}</span></label>
            <input type="range" id="design-opacity" class="design-slider" min="0" max="1" value="${computedStyle.opacity}" step="0.1">
          </div>
        </div>
        
        <!-- Typography Section -->
        <div class="design-section">
          <div class="design-section-title">Typography</div>
          <div class="design-control-group">
            <label class="design-control-label">Font Size: <span id="design-fontsize-value">${computedStyle.fontSize}</span></label>
            <input type="range" id="design-fontsize" class="design-slider" min="8" max="72" value="${parseInt(computedStyle.fontSize)}" step="1">
          </div>
          <div class="design-control-group">
            <label class="design-control-label">Font Weight</label>
            <select id="design-fontweight" class="design-select">
              <option value="300" ${computedStyle.fontWeight === '300' ? 'selected' : ''}>Light</option>
              <option value="400" ${computedStyle.fontWeight === '400' ? 'selected' : ''}>Normal</option>
              <option value="500" ${computedStyle.fontWeight === '500' ? 'selected' : ''}>Medium</option>
              <option value="600" ${computedStyle.fontWeight === '600' ? 'selected' : ''}>Semi Bold</option>
              <option value="700" ${computedStyle.fontWeight === '700' ? 'selected' : ''}>Bold</option>
              <option value="800" ${computedStyle.fontWeight === '800' ? 'selected' : ''}>Extra Bold</option>
            </select>
          </div>
          <div class="design-control-group">
            <label class="design-control-label">Line Height: <span id="design-lineheight-value">${computedStyle.lineHeight}</span></label>
            <input type="range" id="design-lineheight" class="design-slider" min="1" max="3" value="${parseFloat(computedStyle.lineHeight) / parseFloat(computedStyle.fontSize) || 1.5}" step="0.1">
          </div>
          <div class="design-control-group">
            <label class="design-control-label">Letter Spacing: <span id="design-letterspacing-value">${computedStyle.letterSpacing}</span></label>
            <input type="range" id="design-letterspacing" class="design-slider" min="-2" max="10" value="${parseInt(computedStyle.letterSpacing) || 0}" step="0.5">
          </div>
          <div class="design-control-group">
            <label class="design-control-label">Text Align</label>
            <select id="design-textalign" class="design-select">
              <option value="left" ${computedStyle.textAlign === 'left' ? 'selected' : ''}>Left</option>
              <option value="center" ${computedStyle.textAlign === 'center' ? 'selected' : ''}>Center</option>
              <option value="right" ${computedStyle.textAlign === 'right' ? 'selected' : ''}>Right</option>
              <option value="justify" ${computedStyle.textAlign === 'justify' ? 'selected' : ''}>Justify</option>
            </select>
          </div>
        </div>
        
        <!-- Padding Section -->
        <div class="design-section">
          <div class="design-section-title">Padding</div>
          <div class="design-control-group">
            <label class="design-control-label">All: <span id="design-padding-value">${computedStyle.padding}</span></label>
            <input type="range" id="design-padding" class="design-slider" min="0" max="100" value="${parseInt(computedStyle.padding)}" step="1">
          </div>
          <div class="design-control-row">
            <div class="design-control-mini">
              <label class="design-control-label">Top: <span id="design-paddingtop-value">${computedStyle.paddingTop}</span></label>
              <input type="range" id="design-paddingtop" class="design-slider" min="0" max="100" value="${parseInt(computedStyle.paddingTop)}" step="1">
            </div>
            <div class="design-control-mini">
              <label class="design-control-label">Bottom: <span id="design-paddingbottom-value">${computedStyle.paddingBottom}</span></label>
              <input type="range" id="design-paddingbottom" class="design-slider" min="0" max="100" value="${parseInt(computedStyle.paddingBottom)}" step="1">
            </div>
          </div>
          <div class="design-control-row">
            <div class="design-control-mini">
              <label class="design-control-label">Left: <span id="design-paddingleft-value">${computedStyle.paddingLeft}</span></label>
              <input type="range" id="design-paddingleft" class="design-slider" min="0" max="100" value="${parseInt(computedStyle.paddingLeft)}" step="1">
            </div>
            <div class="design-control-mini">
              <label class="design-control-label">Right: <span id="design-paddingright-value">${computedStyle.paddingRight}</span></label>
              <input type="range" id="design-paddingright" class="design-slider" min="0" max="100" value="${parseInt(computedStyle.paddingRight)}" step="1">
            </div>
          </div>
        </div>
        
        <!-- Margin Section -->
        <div class="design-section">
          <div class="design-section-title">Margin</div>
          <div class="design-control-group">
            <label class="design-control-label">All: <span id="design-margin-value">${computedStyle.margin}</span></label>
            <input type="range" id="design-margin" class="design-slider" min="0" max="100" value="${parseInt(computedStyle.margin)}" step="1">
          </div>
          <div class="design-control-row">
            <div class="design-control-mini">
              <label class="design-control-label">Top: <span id="design-margintop-value">${computedStyle.marginTop}</span></label>
              <input type="range" id="design-margintop" class="design-slider" min="0" max="100" value="${parseInt(computedStyle.marginTop)}" step="1">
            </div>
            <div class="design-control-mini">
              <label class="design-control-label">Bottom: <span id="design-marginbottom-value">${computedStyle.marginBottom}</span></label>
              <input type="range" id="design-marginbottom" class="design-slider" min="0" max="100" value="${parseInt(computedStyle.marginBottom)}" step="1">
            </div>
          </div>
          <div class="design-control-row">
            <div class="design-control-mini">
              <label class="design-control-label">Left: <span id="design-marginleft-value">${computedStyle.marginLeft}</span></label>
              <input type="range" id="design-marginleft" class="design-slider" min="0" max="100" value="${parseInt(computedStyle.marginLeft)}" step="1">
            </div>
            <div class="design-control-mini">
              <label class="design-control-label">Right: <span id="design-marginright-value">${computedStyle.marginRight}</span></label>
              <input type="range" id="design-marginright" class="design-slider" min="0" max="100" value="${parseInt(computedStyle.marginRight)}" step="1">
            </div>
          </div>
        </div>
        
        <!-- Border Section -->
        <div class="design-section">
          <div class="design-section-title">Border</div>
          <div class="design-control-group">
            <label class="design-control-label">Border Width: <span id="design-borderwidth-value">${computedStyle.borderWidth}</span></label>
            <input type="range" id="design-borderwidth" class="design-slider" min="0" max="20" value="${parseInt(computedStyle.borderWidth) || 0}" step="1">
          </div>
          <div class="design-control-group">
            <label class="design-control-label">Border Style</label>
            <select id="design-borderstyle" class="design-select">
              <option value="none" ${computedStyle.borderStyle === 'none' ? 'selected' : ''}>None</option>
              <option value="solid" ${computedStyle.borderStyle === 'solid' ? 'selected' : ''}>Solid</option>
              <option value="dashed" ${computedStyle.borderStyle === 'dashed' ? 'selected' : ''}>Dashed</option>
              <option value="dotted" ${computedStyle.borderStyle === 'dotted' ? 'selected' : ''}>Dotted</option>
              <option value="double" ${computedStyle.borderStyle === 'double' ? 'selected' : ''}>Double</option>
            </select>
          </div>
          <div class="design-control-group">
            <label class="design-control-label">Border Color</label>
            <div class="design-color-input-group">
              <input type="color" id="design-border-color" class="design-color-picker" value="${rgbToHex(computedStyle.borderColor)}">
              <input type="text" id="design-border-color-text" class="design-color-text" value="${computedStyle.borderColor}">
            </div>
          </div>
          <div class="design-control-group">
            <label class="design-control-label">Border Radius: <span id="design-radius-value">${computedStyle.borderRadius}</span></label>
            <input type="range" id="design-radius" class="design-slider" min="0" max="50" value="${parseInt(computedStyle.borderRadius)}" step="1">
          </div>
        </div>
        
        <!-- Effects Section -->
        <div class="design-section">
          <div class="design-section-title">Effects</div>
          <div class="design-control-group">
            <label class="design-control-label">Box Shadow</label>
            <select id="design-shadow" class="design-select">
              <option value="none">None</option>
              <option value="0 1px 3px rgba(0,0,0,0.12)">Small</option>
              <option value="0 4px 6px rgba(0,0,0,0.1)">Medium</option>
              <option value="0 10px 25px rgba(0,0,0,0.15)">Large</option>
              <option value="0 20px 40px rgba(0,0,0,0.2)">X-Large</option>
            </select>
          </div>
        </div>
        
        <!-- Display Section -->
        <div class="design-section">
          <div class="design-section-title">Layout</div>
          <div class="design-control-group">
            <label class="design-control-label">Display</label>
            <select id="design-display" class="design-select">
              <option value="block" ${computedStyle.display === 'block' ? 'selected' : ''}>Block</option>
              <option value="inline-block" ${computedStyle.display === 'inline-block' ? 'selected' : ''}>Inline Block</option>
              <option value="flex" ${computedStyle.display === 'flex' ? 'selected' : ''}>Flex</option>
              <option value="grid" ${computedStyle.display === 'grid' ? 'selected' : ''}>Grid</option>
              <option value="none" ${computedStyle.display === 'none' ? 'selected' : ''}>None</option>
            </select>
          </div>
        </div>
        
        <!-- Change Summary -->
        <div class="design-changes-summary" id="design-changes-summary">
          No changes yet
        </div>
      </div>
      
      <div class="design-toolbar-footer">
        <button class="design-btn design-btn-secondary" id="design-cancel-btn">Cancel</button>
        <button class="design-btn design-btn-primary" id="design-apply-btn">Apply to Cursor</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(designToolbar);
  
  // Setup event listeners
  setupDesignToolbarListeners(element, selector, computedStyle);
}

function setupDesignToolbarListeners(element, selector, originalStyle) {
  // Close button
  document.getElementById('design-close-btn').addEventListener('click', () => {
    if (designToolbar && designToolbar.parentNode) {
      designToolbar.parentNode.removeChild(designToolbar);
      designToolbar = null;
    }
  });
  
  // Cancel button
  document.getElementById('design-cancel-btn').addEventListener('click', () => {
    revertDesignChanges(element);
    if (designToolbar && designToolbar.parentNode) {
      designToolbar.parentNode.removeChild(designToolbar);
      designToolbar = null;
    }
  });
  
  // Apply button
  document.getElementById('design-apply-btn').addEventListener('click', () => {
    applyDesignChangesToCursor(selector);
  });
  
  // === DIMENSIONS ===
  // Width
  const widthSlider = document.getElementById('design-width');
  const widthValue = document.getElementById('design-width-value');
  widthSlider.addEventListener('input', (e) => {
    const width = e.target.value + 'px';
    element.style.width = width;
    widthValue.textContent = width;
    trackChange(selector, 'width', originalStyle.width, width);
    updateChangesSummary();
  });
  
  // Height
  const heightSlider = document.getElementById('design-height');
  const heightValue = document.getElementById('design-height-value');
  heightSlider.addEventListener('input', (e) => {
    const height = e.target.value + 'px';
    element.style.height = height;
    heightValue.textContent = height;
    trackChange(selector, 'height', originalStyle.height, height);
    updateChangesSummary();
  });
  
  // Max Width
  const maxWidthSlider = document.getElementById('design-maxwidth');
  const maxWidthValue = document.getElementById('design-maxwidth-value');
  maxWidthSlider.addEventListener('input', (e) => {
    const maxWidth = e.target.value + 'px';
    element.style.maxWidth = maxWidth;
    maxWidthValue.textContent = maxWidth;
    trackChange(selector, 'max-width', originalStyle.maxWidth, maxWidth);
    updateChangesSummary();
  });
  
  // === COLORS & OPACITY ===
  // Background color
  const bgColorPicker = document.getElementById('design-bg-color');
  const bgColorText = document.getElementById('design-bg-color-text');
  bgColorPicker.addEventListener('input', (e) => {
    const color = e.target.value;
    element.style.backgroundColor = color;
    bgColorText.value = color;
    trackChange(selector, 'background-color', originalStyle.backgroundColor, color);
    updateChangesSummary();
  });
  
  // Text color
  const textColorPicker = document.getElementById('design-text-color');
  const textColorText = document.getElementById('design-text-color-text');
  textColorPicker.addEventListener('input', (e) => {
    const color = e.target.value;
    element.style.color = color;
    textColorText.value = color;
    trackChange(selector, 'color', originalStyle.color, color);
    updateChangesSummary();
  });
  
  // Opacity
  const opacitySlider = document.getElementById('design-opacity');
  const opacityValue = document.getElementById('design-opacity-value');
  opacitySlider.addEventListener('input', (e) => {
    const opacity = e.target.value;
    element.style.opacity = opacity;
    opacityValue.textContent = opacity;
    trackChange(selector, 'opacity', originalStyle.opacity, opacity);
    updateChangesSummary();
  });
  
  // === TYPOGRAPHY ===
  // Font size
  const fontSizeSlider = document.getElementById('design-fontsize');
  const fontSizeValue = document.getElementById('design-fontsize-value');
  fontSizeSlider.addEventListener('input', (e) => {
    const size = e.target.value + 'px';
    element.style.fontSize = size;
    fontSizeValue.textContent = size;
    trackChange(selector, 'font-size', originalStyle.fontSize, size);
    updateChangesSummary();
  });
  
  // Font weight
  const fontWeightSelect = document.getElementById('design-fontweight');
  fontWeightSelect.addEventListener('change', (e) => {
    const weight = e.target.value;
    element.style.fontWeight = weight;
    trackChange(selector, 'font-weight', originalStyle.fontWeight, weight);
    updateChangesSummary();
  });
  
  // Line height
  const lineHeightSlider = document.getElementById('design-lineheight');
  const lineHeightValue = document.getElementById('design-lineheight-value');
  lineHeightSlider.addEventListener('input', (e) => {
    const lineHeight = e.target.value;
    element.style.lineHeight = lineHeight;
    lineHeightValue.textContent = lineHeight;
    trackChange(selector, 'line-height', originalStyle.lineHeight, lineHeight);
    updateChangesSummary();
  });
  
  // Letter spacing
  const letterSpacingSlider = document.getElementById('design-letterspacing');
  const letterSpacingValue = document.getElementById('design-letterspacing-value');
  letterSpacingSlider.addEventListener('input', (e) => {
    const spacing = e.target.value + 'px';
    element.style.letterSpacing = spacing;
    letterSpacingValue.textContent = spacing;
    trackChange(selector, 'letter-spacing', originalStyle.letterSpacing, spacing);
    updateChangesSummary();
  });
  
  // Text align
  const textAlignSelect = document.getElementById('design-textalign');
  textAlignSelect.addEventListener('change', (e) => {
    const align = e.target.value;
    element.style.textAlign = align;
    trackChange(selector, 'text-align', originalStyle.textAlign, align);
    updateChangesSummary();
  });
  
  // === PADDING ===
  // Padding all
  const paddingSlider = document.getElementById('design-padding');
  const paddingValue = document.getElementById('design-padding-value');
  paddingSlider.addEventListener('input', (e) => {
    const padding = e.target.value + 'px';
    element.style.padding = padding;
    paddingValue.textContent = padding;
    trackChange(selector, 'padding', originalStyle.padding, padding);
    updateChangesSummary();
  });
  
  // Padding top
  const paddingTopSlider = document.getElementById('design-paddingtop');
  const paddingTopValue = document.getElementById('design-paddingtop-value');
  paddingTopSlider.addEventListener('input', (e) => {
    const padding = e.target.value + 'px';
    element.style.paddingTop = padding;
    paddingTopValue.textContent = padding;
    trackChange(selector, 'padding-top', originalStyle.paddingTop, padding);
    updateChangesSummary();
  });
  
  // Padding bottom
  const paddingBottomSlider = document.getElementById('design-paddingbottom');
  const paddingBottomValue = document.getElementById('design-paddingbottom-value');
  paddingBottomSlider.addEventListener('input', (e) => {
    const padding = e.target.value + 'px';
    element.style.paddingBottom = padding;
    paddingBottomValue.textContent = padding;
    trackChange(selector, 'padding-bottom', originalStyle.paddingBottom, padding);
    updateChangesSummary();
  });
  
  // Padding left
  const paddingLeftSlider = document.getElementById('design-paddingleft');
  const paddingLeftValue = document.getElementById('design-paddingleft-value');
  paddingLeftSlider.addEventListener('input', (e) => {
    const padding = e.target.value + 'px';
    element.style.paddingLeft = padding;
    paddingLeftValue.textContent = padding;
    trackChange(selector, 'padding-left', originalStyle.paddingLeft, padding);
    updateChangesSummary();
  });
  
  // Padding right
  const paddingRightSlider = document.getElementById('design-paddingright');
  const paddingRightValue = document.getElementById('design-paddingright-value');
  paddingRightSlider.addEventListener('input', (e) => {
    const padding = e.target.value + 'px';
    element.style.paddingRight = padding;
    paddingRightValue.textContent = padding;
    trackChange(selector, 'padding-right', originalStyle.paddingRight, padding);
    updateChangesSummary();
  });
  
  // === MARGIN ===
  // Margin all
  const marginSlider = document.getElementById('design-margin');
  const marginValue = document.getElementById('design-margin-value');
  marginSlider.addEventListener('input', (e) => {
    const margin = e.target.value + 'px';
    element.style.margin = margin;
    marginValue.textContent = margin;
    trackChange(selector, 'margin', originalStyle.margin, margin);
    updateChangesSummary();
  });
  
  // Margin top
  const marginTopSlider = document.getElementById('design-margintop');
  const marginTopValue = document.getElementById('design-margintop-value');
  marginTopSlider.addEventListener('input', (e) => {
    const margin = e.target.value + 'px';
    element.style.marginTop = margin;
    marginTopValue.textContent = margin;
    trackChange(selector, 'margin-top', originalStyle.marginTop, margin);
    updateChangesSummary();
  });
  
  // Margin bottom
  const marginBottomSlider = document.getElementById('design-marginbottom');
  const marginBottomValue = document.getElementById('design-marginbottom-value');
  marginBottomSlider.addEventListener('input', (e) => {
    const margin = e.target.value + 'px';
    element.style.marginBottom = margin;
    marginBottomValue.textContent = margin;
    trackChange(selector, 'margin-bottom', originalStyle.marginBottom, margin);
    updateChangesSummary();
  });
  
  // Margin left
  const marginLeftSlider = document.getElementById('design-marginleft');
  const marginLeftValue = document.getElementById('design-marginleft-value');
  marginLeftSlider.addEventListener('input', (e) => {
    const margin = e.target.value + 'px';
    element.style.marginLeft = margin;
    marginLeftValue.textContent = margin;
    trackChange(selector, 'margin-left', originalStyle.marginLeft, margin);
    updateChangesSummary();
  });
  
  // Margin right
  const marginRightSlider = document.getElementById('design-marginright');
  const marginRightValue = document.getElementById('design-marginright-value');
  marginRightSlider.addEventListener('input', (e) => {
    const margin = e.target.value + 'px';
    element.style.marginRight = margin;
    marginRightValue.textContent = margin;
    trackChange(selector, 'margin-right', originalStyle.marginRight, margin);
    updateChangesSummary();
  });
  
  // === BORDER ===
  // Border width
  const borderWidthSlider = document.getElementById('design-borderwidth');
  const borderWidthValue = document.getElementById('design-borderwidth-value');
  borderWidthSlider.addEventListener('input', (e) => {
    const width = e.target.value + 'px';
    element.style.borderWidth = width;
    borderWidthValue.textContent = width;
    trackChange(selector, 'border-width', originalStyle.borderWidth, width);
    updateChangesSummary();
  });
  
  // Border style
  const borderStyleSelect = document.getElementById('design-borderstyle');
  borderStyleSelect.addEventListener('change', (e) => {
    const style = e.target.value;
    element.style.borderStyle = style;
    trackChange(selector, 'border-style', originalStyle.borderStyle, style);
    updateChangesSummary();
  });
  
  // Border color
  const borderColorPicker = document.getElementById('design-border-color');
  const borderColorText = document.getElementById('design-border-color-text');
  borderColorPicker.addEventListener('input', (e) => {
    const color = e.target.value;
    element.style.borderColor = color;
    borderColorText.value = color;
    trackChange(selector, 'border-color', originalStyle.borderColor, color);
    updateChangesSummary();
  });
  
  // Border radius
  const radiusSlider = document.getElementById('design-radius');
  const radiusValue = document.getElementById('design-radius-value');
  radiusSlider.addEventListener('input', (e) => {
    const radius = e.target.value + 'px';
    element.style.borderRadius = radius;
    radiusValue.textContent = radius;
    trackChange(selector, 'border-radius', originalStyle.borderRadius, radius);
    updateChangesSummary();
  });
  
  // === EFFECTS ===
  // Box shadow
  const shadowSelect = document.getElementById('design-shadow');
  shadowSelect.addEventListener('change', (e) => {
    const shadow = e.target.value;
    element.style.boxShadow = shadow;
    trackChange(selector, 'box-shadow', originalStyle.boxShadow, shadow);
    updateChangesSummary();
  });
  
  // === LAYOUT ===
  // Display
  const displaySelect = document.getElementById('design-display');
  displaySelect.addEventListener('change', (e) => {
    const display = e.target.value;
    element.style.display = display;
    trackChange(selector, 'display', originalStyle.display, display);
    updateChangesSummary();
  });
}

function trackChange(selector, property, oldValue, newValue) {
  if (!designChanges[selector]) {
    designChanges[selector] = { originalStyles: {}, newStyles: {} };
  }
  
  if (!designChanges[selector].originalStyles[property]) {
    designChanges[selector].originalStyles[property] = oldValue;
  }
  
  designChanges[selector].newStyles[property] = newValue;
}

function updateChangesSummary() {
  const summaryEl = document.getElementById('design-changes-summary');
  if (!summaryEl) return;
  
  const selector = Object.keys(designChanges)[Object.keys(designChanges).length - 1];
  if (!selector || !designChanges[selector]) {
    summaryEl.textContent = 'No changes yet';
    return;
  }
  
  const changes = designChanges[selector].newStyles;
  const changeCount = Object.keys(changes).length;
  
  if (changeCount === 0) {
    summaryEl.textContent = 'No changes yet';
  } else {
    const changeList = Object.entries(changes)
      .map(([prop, value]) => `${prop}: ${value}`)
      .join('\n');
    summaryEl.innerHTML = `<strong>${changeCount} change(s):</strong><br><small>${changeList.replace(/\n/g, '<br>')}</small>`;
  }
}

function revertDesignChanges(element) {
  const selector = getElementSelector(element);
  if (!designChanges[selector]) return;
  
  const original = designChanges[selector].originalStyles;
  for (const [prop, value] of Object.entries(original)) {
    element.style[toCamelCase(prop)] = value;
  }
  
  delete designChanges[selector];
}

async function applyDesignChangesToCursor(selector) {
  if (!designChanges[selector]) {
    showNotification('No changes to apply', 'info');
    return;
  }
  
  const changes = designChanges[selector];
  const prompt = generatePromptFromDesignChanges(selector, changes);
  
  // Show notification
  showNotification('Sending design changes to Cursor...', 'info');
  
  // Send to Cursor
  try {
    const response = await fetch('http://localhost:9876/edit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        instruction: prompt,
        elementContext: {
          selector: selector,
          designChanges: changes
        },
        filePath: guessFilePath(),
        autoSubmit: true
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      showNotification('Design changes sent to Cursor!', 'success');
      if (designToolbar && designToolbar.parentNode) {
        designToolbar.parentNode.removeChild(designToolbar);
        designToolbar = null;
      }
    } else {
      showNotification('Error: ' + result.error, 'error');
    }
  } catch (error) {
    showNotification('Error connecting to Cursor. Make sure the extension is running.', 'error');
  }
}

function generatePromptFromDesignChanges(selector, changes) {
  let prompt = `Update styles for element: ${selector}\n\n`;
  prompt += 'Apply the following visual changes:\n\n';
  
  const styleChanges = [];
  for (const [prop, value] of Object.entries(changes.newStyles)) {
    const oldValue = changes.originalStyles[prop];
    styleChanges.push(`- Change ${prop} from "${oldValue}" to "${value}"`);
  }
  
  prompt += styleChanges.join('\n');
  prompt += '\n\nMake these changes in the appropriate CSS file or inline styles.';
  
  return prompt;
}

// Helper functions
function rgbToHex(rgb) {
  if (!rgb || rgb === 'rgba(0, 0, 0, 0)') return '#ffffff';
  
  const result = rgb.match(/\d+/g);
  if (!result) return '#ffffff';
  
  const r = parseInt(result[0]);
  const g = parseInt(result[1]);
  const b = parseInt(result[2]);
  
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function toCamelCase(str) {
  return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
}

function getElementSelector(element) {
  if (element.id) return `#${element.id}`;
  if (element.className) return `.${element.className.split(' ')[0]}`;
  return element.tagName.toLowerCase();
}

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `cursor-editor-notification cursor-editor-notification-${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('cursor-editor-notification-show');
  }, 10);
  
  setTimeout(() => {
    notification.classList.remove('cursor-editor-notification-show');
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

