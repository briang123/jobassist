// Model Information
const MODEL_INFO = {
  'gemini-1.5-flash': {
    name: 'Gemini 1.5 Flash',
    description: 'Fastest, 1M tokens, best for general use',
    inputTokens: 1000000,
    outputTokens: 1000000,
    speed: 'Fastest',
    bestFor: 'General chat, quick responses, development',
  },
  'gemini-1.5-pro': {
    name: 'Gemini 1.5 Pro',
    description: 'Most capable, 2M tokens, complex reasoning',
    inputTokens: 2000000,
    outputTokens: 2000000,
    speed: 'Slower but more capable',
    bestFor: 'Complex reasoning, detailed analysis',
  },
  'gemini-1.0-pro': {
    name: 'Gemini 1.0 Pro',
    description: 'Balanced, 30K tokens, moderate complexity',
    inputTokens: 30000,
    outputTokens: 30000,
    speed: 'Balanced performance',
    bestFor: 'General tasks, moderate complexity',
  },
  'gemini-1.0-flash': {
    name: 'Gemini 1.0 Flash',
    description: 'Fast, 30K tokens, quick tasks',
    inputTokens: 30000,
    outputTokens: 30000,
    speed: 'Fast responses',
    bestFor: 'Quick tasks, simple queries',
  },
};

// Chat Panel Draggable Functionality
const ChatPanelDragger = {
  isDragging: false,
  startX: 0,
  startWidth: 0,
  minWidth: 300,
  maxWidth: 800, // Allow up to 800px

  init: function () {
    this.ensureOpenClass();
    this.loadSavedWidth();
    this.setupEventListeners();
  },

  loadSavedWidth: function () {
    const savedWidth = localStorage.getItem('chatPanelWidth');
    const chatPanel = document.getElementById('chat-panel');
    if (savedWidth && chatPanel && chatPanel.classList.contains('open')) {
      const width = parseInt(savedWidth);
      if (width >= this.minWidth && width <= this.maxWidth) {
        chatPanel.style.width = width + 'px';
        if (window.innerWidth >= 768) {
          document.body.style.gridTemplateColumns = `240px 1fr ${width}px`;
        }
      }
    } else if (chatPanel && chatPanel.classList.contains('closed')) {
      chatPanel.style.width = '';
    }
  },

  saveWidth: function (width) {
    localStorage.setItem('chatPanelWidth', width.toString());
  },

  setupEventListeners: function () {
    const resizeHandle = document.getElementById('chat-resize-handle');
    if (!resizeHandle) return;

    // Only enable dragging on desktop
    if (window.innerWidth > 768) {
      resizeHandle.addEventListener('mousedown', (e) => {
        this.startDragging(e);
      });

      document.addEventListener('mousemove', (e) => {
        if (this.isDragging) {
          this.handleDrag(e);
        }
      });

      document.addEventListener('mouseup', () => {
        if (this.isDragging) {
          this.stopDragging();
        }
      });

      // Prevent text selection while dragging
      resizeHandle.addEventListener('selectstart', (e) => {
        e.preventDefault();
      });
    }

    // Handle window resize
    window.addEventListener('resize', () => {
      const chatPanel = document.getElementById('chat-panel');
      if (window.innerWidth <= 768) {
        // On mobile, reset main content margin
        const mainElement = document.querySelector('main');
        if (mainElement) {
          mainElement.style.marginRight = '0px';
        }
        // Handle mobile chat behavior
        this.setupMobileChat();
      } else {
        // On desktop, restore saved width only if chat is open
        if (chatPanel && chatPanel.classList.contains('open')) {
          this.loadSavedWidth();
        }
      }
    });

    // Setup mobile chat behavior
    if (window.innerWidth <= 768) {
      this.setupMobileChat();
    }
  },

  // Remove openMobileChat, closeMobileChat, and any references to chatPanel.classList.add/remove('show', 'collapsed'), chat-backdrop, and chat-reopen-btn for mobile
  // Remove any event listeners or logic for chat-backdrop and chat-reopen-btn
  // The chat panel should always be visible on all screen sizes
  startDragging: function (e) {
    this.isDragging = true;
    this.startX = e.clientX;
    this.startWidth = parseInt(getComputedStyle(document.getElementById('chat-panel')).width);

    document.getElementById('chat-resize-handle').classList.add('dragging');
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';
  },

  handleDrag: function (e) {
    if (!this.isDragging) return;
    const chatPanel = document.getElementById('chat-panel');
    if (!chatPanel || !chatPanel.classList.contains('open')) return;
    const deltaX = this.startX - e.clientX; // Reversed: dragging right narrows, left widens
    let newWidth = Math.max(this.minWidth, Math.min(this.maxWidth, this.startWidth + deltaX));
    if (window.innerWidth >= 1400 && newWidth > 800) {
      newWidth = 800;
    }
    chatPanel.style.width = newWidth + 'px';
    if (window.innerWidth >= 768) {
      document.body.style.gridTemplateColumns = `240px 1fr ${newWidth}px`;
    }
  },

  stopDragging: function () {
    if (!this.isDragging) return;
    this.isDragging = false;
    const chatPanel = document.getElementById('chat-panel');
    if (!chatPanel || !chatPanel.classList.contains('open')) return;
    const currentWidth = parseInt(getComputedStyle(chatPanel).width);
    document.getElementById('chat-resize-handle').classList.remove('dragging');
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    this.saveWidth(currentWidth);
    if (window.innerWidth >= 768) {
      document.body.style.gridTemplateColumns = `240px 1fr ${currentWidth}px`;
    }
  },

  // Ensure chat panel has 'open' class if visible
  ensureOpenClass: function () {
    const chatPanel = document.getElementById('chat-panel');
    if (chatPanel && chatPanel.style.display !== 'none' && !chatPanel.classList.contains('open')) {
      chatPanel.classList.add('open');
    }
  },
};

// Usage Tracking
const UsageTracker = {
  getUsageKey: function (model) {
    const today = new Date().toISOString().split('T')[0];
    return `usage_${model}_${today}`;
  },

  incrementUsage: function (model) {
    const key = this.getUsageKey(model);
    const current = parseInt(sessionStorage.getItem(key) || '0');
    sessionStorage.setItem(key, (current + 1).toString());
  },

  getUsage: function (model) {
    const key = this.getUsageKey(model);
    return parseInt(sessionStorage.getItem(key) || '0');
  },

  getRemaining: function (model) {
    const used = this.getUsage(model);
    return Math.max(0, 1500 - used); // 1500 requests per day limit
  },

  getResetTime: function () {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    return tomorrow.toISOString();
  },
};

// Storage Manager - handles both sessionStorage and memory-only
const StorageManager = {
  // Memory-only storage (closure)
  memoryStorage: (function () {
    let apiKey = null;
    let isValid = false;
    let storageMethod = 'sessionStorage';
    let selectedModel = 'gemini-1.5-flash';

    return {
      setKey: function (key, method) {
        apiKey = key;
        isValid = true;
        storageMethod = method;
      },
      getKey: function () {
        return apiKey;
      },
      isValid: function () {
        return isValid;
      },
      getStorageMethod: function () {
        return storageMethod;
      },
      setModel: function (model) {
        selectedModel = model;
      },
      getModel: function () {
        return selectedModel;
      },
      clear: function () {
        apiKey = null;
        isValid = false;
      },
    };
  })(),

  // Save API key based on selected method
  saveApiKey: function (key, method) {
    if (method === 'sessionStorage') {
      sessionStorage.setItem('gemini_api_key', key);
      sessionStorage.setItem('gemini_api_key_valid', 'true');
      sessionStorage.setItem('gemini_api_key_method', method);
      sessionStorage.setItem('gemini_api_key_timestamp', new Date().toISOString());
    } else {
      // Memory-only storage
      this.memoryStorage.setKey(key, method);
    }
  },

  // Get API key from appropriate storage
  getApiKey: function () {
    const method = this.getStorageMethod();
    if (method === 'sessionStorage') {
      return sessionStorage.getItem('gemini_api_key');
    } else {
      return this.memoryStorage.getKey();
    }
  },

  // Get current storage method
  getStorageMethod: function () {
    const sessionMethod = sessionStorage.getItem('gemini_api_key_method');
    if (sessionMethod) {
      return sessionMethod;
    }
    return this.memoryStorage.getStorageMethod();
  },

  // Check if key is valid
  isKeyValid: function () {
    const method = this.getStorageMethod();
    if (method === 'sessionStorage') {
      return sessionStorage.getItem('gemini_api_key_valid') === 'true';
    } else {
      return this.memoryStorage.isValid();
    }
  },

  // Clear API key from all storage
  clearApiKey: function () {
    sessionStorage.removeItem('gemini_api_key');
    sessionStorage.removeItem('gemini_api_key_valid');
    sessionStorage.removeItem('gemini_api_key_method');
    sessionStorage.removeItem('gemini_api_key_timestamp');
    this.memoryStorage.clear();
  },

  // Model management
  setModel: function (model) {
    sessionStorage.setItem('gemini_api_model', model);
    this.memoryStorage.setModel(model);
  },

  getModel: function () {
    const sessionModel = sessionStorage.getItem('gemini_api_model');
    if (sessionModel) {
      return sessionModel;
    }
    return this.memoryStorage.getModel();
  },
};

// Development mode detection
function isDevelopmentMode() {
  const isDev =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    document.body.dataset.development === 'true';
  console.log('Development mode check:', {
    hostname: window.location.hostname,
    development: document.body.dataset.development,
    isDev: isDev,
  });
  return isDev;
}

// Initialize development mode
function initializeDevelopmentMode() {
  if (isDevelopmentMode()) {
    document.body.classList.add('development-mode');
    document.getElementById('dev-mode-indicator').style.display = 'flex';
    // Keep settings button visible in development mode for testing
    const settingsBtn = document.getElementById('settings-btn');
    if (settingsBtn) {
      settingsBtn.style.display = 'flex';
    }
  }
}

// Settings Panel Functions
function openSettings() {
  const devOption = document.getElementById('dev-storage-option');
  const method = sessionStorage.getItem('gemini_api_key_method');
  if (devOption) {
    if (method === 'sessionStorage' || method === 'memory') {
      devOption.style.display = '';
    } else {
      devOption.style.display = 'none';
    }
  }
  const messagesArea = document.getElementById('chat-messages');
  const settingsPanel = document.getElementById('chat-settings-panel');
  const clearApiKeyBtn = document.getElementById('clear-api-key-btn');
  if (!messagesArea || !settingsPanel) return;
  if (settingsPanel.style.display === 'block') {
    // If open, close it
    messagesArea.style.display = 'block';
    settingsPanel.style.display = 'none';
    return;
  }
  // If closed, open it
  messagesArea.style.display = 'none';
  settingsPanel.style.display = 'block';

  // Restore storage method selection from sessionStorage
  const devRadio = document.querySelector('input[name="storage-method"][value="development"]');
  const sessionRadio = document.querySelector(
    'input[name="storage-method"][value="sessionStorage"]',
  );
  const memoryRadio = document.querySelector('input[name="storage-method"][value="memory"]');
  const apiKeyInput = document.getElementById('api-key-input');
  const keyStatus = document.getElementById('key-status');
  const devModeInfo = document.getElementById('dev-mode-info');
  document
    .querySelectorAll('.storage-options .radio-option')
    .forEach((o) => o.classList.remove('selected'));
  if (method === 'memory') {
    memoryRadio.checked = true;
    memoryRadio.closest('.radio-option').classList.add('selected');
    apiKeyInput.disabled = false;
    apiKeyInput.type = 'password';
    apiKeyInput.classList.remove('dev-masked');
    apiKeyInput.placeholder = 'Enter your API key';
    const key = StorageManager.memoryStorage.getKey && StorageManager.memoryStorage.getKey();
    console.log('[Memory Mode] Current in-memory API key:', key);
    apiKeyInput.value = key || '';
    if (keyStatus) keyStatus.textContent = '';
    if (devModeInfo) devModeInfo.style.display = 'none';
    const toggleBtn = document.getElementById('toggle-api-key');
    if (toggleBtn) {
      toggleBtn.style.display = 'flex';
      toggleBtn.disabled = false;
      toggleBtn.style.opacity = '1';
    }
    return;
  }
  if (method === 'sessionStorage') {
    sessionRadio.checked = true;
    sessionRadio.closest('.radio-option').classList.add('selected');
    apiKeyInput.disabled = false;
    apiKeyInput.type = 'password';
    apiKeyInput.classList.remove('dev-masked');
    apiKeyInput.placeholder = 'Enter your API key';
    const key = sessionStorage.getItem('gemini_api_key');
    apiKeyInput.value = key || '';
    if (keyStatus) keyStatus.textContent = '';
    if (devModeInfo) devModeInfo.style.display = 'none';
    const toggleBtn = document.getElementById('toggle-api-key');
    if (toggleBtn) {
      toggleBtn.style.display = 'flex';
      toggleBtn.disabled = false;
      toggleBtn.style.opacity = '1';
    }
    return;
  }
  // Default to development mode
  devRadio.checked = true;
  devRadio.closest('.radio-option').classList.add('selected');
  fetch('/api/chat/development-key')
    .then((r) => r.json())
    .then((data) => {
      if (data.success) {
        window.devApiKey = data.full_key;
        apiKeyInput.value = data.masked_key;
        apiKeyInput.type = 'text';
        apiKeyInput.classList.add('dev-masked');
        apiKeyInput.disabled = true;
        apiKeyInput.placeholder = 'API key managed by server';
        if (devModeInfo) devModeInfo.style.display = 'block';
        if (keyStatus) keyStatus.style.display = 'none';
      }
    });

  // Consolidate dev mode info and key status
  const isDev = isDevelopmentMode();
  if (isDev) {
    if (devModeInfo) {
      devModeInfo.style.display = 'block';
      devModeInfo.textContent =
        'Development Mode: API key is automatically managed by the server and is valid. No settings needed.';
    }
    if (keyStatus) {
      keyStatus.style.display = 'none';
    }
    // Ensure Development storage is selected in UI
    const devRadio = document.querySelector('input[name="storage-method"][value="development"]');
    if (devRadio) devRadio.checked = true;
    document.querySelectorAll('.storage-options .radio-option').forEach((option) => {
      if (option.getAttribute('data-storage') === 'development') {
        option.classList.add('selected');
      } else {
        option.classList.remove('selected');
      }
    });
  } else {
    if (devModeInfo) devModeInfo.style.display = 'none';
    if (keyStatus) keyStatus.style.display = '';
  }

  console.log('Messages area:', messagesArea);
  console.log('Settings panel:', settingsPanel);
  console.log('Is development mode:', isDevelopmentMode());

  if (!messagesArea || !settingsPanel) {
    console.error('Required elements not found');
    return;
  }

  // Hide messages and show settings panel
  // messagesArea.style.display = 'none'; // This line is now handled by the toggle logic
  // settingsPanel.style.display = 'block'; // This line is now handled by the toggle logic

  console.log('Settings panel display style:', settingsPanel.style.display);

  // Show/hide development mode info
  // const devModeInfo = document.getElementById('dev-mode-info'); // This line is now handled by the consolidation
  // if (devModeInfo) { // This line is now handled by the consolidation
  //   devModeInfo.style.display = isDevelopmentMode() ? 'block' : 'none'; // This line is now handled by the consolidation
  //   console.log('Dev mode info display:', devModeInfo.style.display); // This line is now handled by the consolidation
  // }

  // Show settings fields in development mode for testing
  const settingsFields = document.getElementById('settings-fields');
  if (settingsFields) {
    settingsFields.style.display = 'block';
    console.log('Settings fields display:', settingsFields.style.display);
  }

  loadCurrentSettings();
  console.log('Settings panel opened successfully');

  // Add Gemini API Status link if not already present
  if (settingsPanel && !document.getElementById('gemini-status-link')) {
    const statusLink = document.createElement('div');
    statusLink.id = 'gemini-status-link';
    statusLink.style.marginTop = '24px';
    statusLink.innerHTML = `
      <hr style="margin: 16px 0;">
      <div style="font-size: 13px; color: #888;">
        <b>Having issues?</b><br>
        Check <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a> or <a href="https://status.cloud.google.com/incident/zall" target="_blank" rel="noopener noreferrer">Gemini API Status</a> for service status and usage.<br>
        <a href="https://ai.google.dev/gemini-api/docs/rate-limits" target="_blank" rel="noopener noreferrer">Gemini API Rate Limits</a>
      </div>
    `;
    settingsPanel.appendChild(statusLink);
  }
}

function closeSettings() {
  console.log('Closing settings panel...');
  const messagesArea = document.getElementById('chat-messages');
  const settingsPanel = document.getElementById('chat-settings-panel');

  console.log('Messages area:', messagesArea);
  console.log('Settings panel:', settingsPanel);

  if (!messagesArea || !settingsPanel) {
    console.error('Required elements not found');
    return;
  }

  // Show messages and hide settings panel
  messagesArea.style.display = 'block';
  settingsPanel.style.display = 'none';

  console.log('Settings panel display style:', settingsPanel.style.display);
  console.log('Settings panel closed successfully');
}

function maskApiKey(key) {
  if (!key || key.length < 8) return '********';
  return key.slice(0, 4) + '****' + key.slice(-4);
}

async function loadCurrentSettings() {
  const currentKey = StorageManager.getApiKey();
  const currentMethod = StorageManager.getStorageMethod();
  const currentModel = StorageManager.getModel();
  const apiKeyInput = document.getElementById('api-key-input');
  const keyStatus = document.getElementById('key-status');

  // Always check backend for development mode support
  let devModeAvailable = false;
  let devKeyData = null;
  try {
    const response = await fetch('/api/chat/development-key');
    if (response.ok) {
      const data = await response.json();
      if (data.success) {
        devModeAvailable = true;
        devKeyData = data;
      }
    }
  } catch (err) {
    devModeAvailable = false;
  }

  const devOption = document.getElementById('dev-storage-option');
  const devRadio = devOption.querySelector('input');
  const sessionRadio = document.querySelector(
    'input[name="storage-method"][value="sessionStorage"]',
  );
  const memoryRadio = document.querySelector('input[name="storage-method"][value="memory"]');

  if (devModeAvailable) {
    devOption.style.display = '';
    devRadio.disabled = false;
    devRadio.checked = true;
    sessionRadio.checked = false;
    memoryRadio.checked = false;
    window.devApiKey = devKeyData.full_key;
    apiKeyInput.value = devKeyData.masked_key;
    apiKeyInput.type = 'text';
    apiKeyInput.classList.add('dev-masked');
    apiKeyInput.disabled = true;
    apiKeyInput.placeholder = 'API key managed by server';
    const toggleBtn = document.getElementById('toggle-api-key');
    if (toggleBtn) toggleBtn.style.display = 'none';
    updateStorageOptionsUI('development');
    keyStatus.textContent = 'Development API key is configured and valid';
    keyStatus.className = 'key-status success';
  } else {
    devOption.style.display = 'none';
    devRadio.disabled = true;
    sessionRadio.checked = true;
    memoryRadio.checked = false;
    apiKeyInput.value = currentKey || '';
    apiKeyInput.type = 'password';
    apiKeyInput.classList.remove('dev-masked');
    apiKeyInput.disabled = false;
    apiKeyInput.placeholder = 'Enter your API key';
    const toggleBtn = document.getElementById('toggle-api-key');
    if (toggleBtn) {
      toggleBtn.style.display = 'flex';
      toggleBtn.disabled = false;
      toggleBtn.style.opacity = '1';
    }
    updateStorageOptionsUI('none');
    keyStatus.textContent = '';
    keyStatus.className = 'key-status';
  }

  // Set model selection
  const modelRadio = document.querySelector(`input[name="ai-model"][value="${currentModel}"]`);
  if (modelRadio) modelRadio.checked = true;

  updateKeyStatus();
  updateUsageInfo(currentModel);
}

function validateAndSaveKey() {
  const apiKey = document.getElementById('api-key-input').value.trim();
  const storageMethod = document.querySelector('input[name="storage-method"]:checked').value;
  const selectedModel = document.querySelector('input[name="ai-model"]:checked').value;

  // Frontend validation
  if (!apiKey.startsWith('AIza')) {
    showKeyStatus('error', 'API key must start with "AIza"');
    return;
  }

  // Show loading state
  showKeyStatus('loading', 'Validating API key...');

  // Send to backend for validation
  fetch('/api/chat/validate-key', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: apiKey }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.valid) {
        // Save key and model using selected method
        StorageManager.saveApiKey(apiKey, storageMethod);
        StorageManager.setModel(selectedModel);
        showKeyStatus('success', `API key saved using ${storageMethod} storage`);
        updateUsageInfo(selectedModel);
        closeSettings();
        enableChat(); // Enable chat functionality
      } else {
        showKeyStatus('error', data.message || 'Invalid API key');
      }
    })
    .catch((error) => {
      showKeyStatus('error', 'Failed to validate API key');
    });
}

function showKeyStatus(type, message) {
  const statusDiv = document.getElementById('key-status');
  statusDiv.className = `key-status ${type}`;
  statusDiv.textContent = message;
}

function updateUsageInfo() {
  document.getElementById('rate-limit').textContent = '1500 requests per day (Free tier)';

  // Calculate reset time in user's timezone
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const resetTime = tomorrow.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  });

  document.getElementById('reset-time').textContent = `Resets daily at ${resetTime}`;
}

function updateKeyStatus() {
  if (isDevelopmentMode()) {
    // In development mode, check if we have a development API key
    if (window.devApiKey) {
      showKeyStatus('success', 'Development API key is configured and valid');
    } else {
      showKeyStatus('warning', 'Development API key not configured');
    }
  } else {
    // Normal mode - check frontend storage
    const isValid = StorageManager.isKeyValid();
    if (isValid) {
      showKeyStatus('success', 'API key is valid and saved');
    } else {
      showKeyStatus('warning', 'No API key configured');
    }
  }
}

function clearApiKey() {
  StorageManager.clearApiKey();
  document.getElementById('api-key-input').value = '';
  showKeyStatus('warning', 'API key cleared');
}

// Model selection change handler
document.addEventListener('change', function (e) {
  if (e.target.name === 'ai-model') {
    const selectedModel = e.target.value;
    StorageManager.setModel(selectedModel);
    updateUsageInfo(selectedModel);
  }
});

// Copy Message Functionality
function copyMessage(button) {
  const messageContent = button.closest('.message-content');
  const messageText = messageContent.querySelector('.message-text').textContent;

  // Copy to clipboard
  navigator.clipboard
    .writeText(messageText)
    .then(() => {
      // Visual feedback
      const originalText = button.innerHTML;
      button.innerHTML = '<i class="fas fa-check" style="font-size: 8px;"></i>';
      button.classList.add('copied');

      // Reset after 2 seconds
      setTimeout(() => {
        button.innerHTML = originalText;
        button.classList.remove('copied');
      }, 2000);
    })
    .catch((err) => {
      console.error('Failed to copy: ', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = messageText;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);

      // Visual feedback
      const originalText = button.innerHTML;
      button.innerHTML = '<i class="fas fa-check" style="font-size: 8px;"></i>';
      button.classList.add('copied');

      setTimeout(() => {
        button.innerHTML = originalText;
        button.classList.remove('copied');
      }, 2000);
    });
}

// Function to create message with copy functionality
function createMessage(content, type, timestamp) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;

  const messageContent = document.createElement('div');
  messageContent.className = 'message-content';

  const messageText = document.createElement('div');
  messageText.className = 'message-text';
  messageText.textContent = content;

  messageContent.appendChild(messageText);

  // Add copy button for assistant messages
  if (type === 'assistant') {
    const messageActions = document.createElement('div');
    messageActions.className = 'message-actions';

    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.onclick = () => copyMessage(copyBtn);
    copyBtn.title = 'Copy to clipboard';
    copyBtn.innerHTML = '<i class="fas fa-copy" style="font-size: 8px;"></i>';

    messageActions.appendChild(copyBtn);
    messageContent.appendChild(messageActions);
  }

  const messageTime = document.createElement('div');
  messageTime.className = 'message-time';
  messageTime.textContent = timestamp;

  messageDiv.appendChild(messageContent);
  messageDiv.appendChild(messageTime);

  return messageDiv;
}

// File Attachment Functionality
let attachedFile = null;

function toggleFileInput() {
  document.getElementById('file-input').click();
}

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (file) {
    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/png',
      'image/jpeg',
      'text/csv',
    ];

    if (!allowedTypes.includes(file.type)) {
      alert('Please select a valid file type (PDF, DOC, DOCX, TXT, PNG, JPG, CSV)');
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    attachedFile = file;
    showFilePreview(file);
  }
}

function showFilePreview(file) {
  const preview = document.getElementById('file-preview');
  const fileName = preview.querySelector('.file-name');

  fileName.textContent = file.name;
  preview.style.display = 'block';
}

function removeFile() {
  attachedFile = null;
  document.getElementById('file-preview').style.display = 'none';
  document.getElementById('file-input').value = '';
}

// Chat functionality
function addMessage(content, type) {
  const messagesContainer = document.getElementById('chat-messages');
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const messageElement = createMessage(content, type, timestamp);
  messagesContainer.appendChild(messageElement);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function showLoadingIndicator() {
  const messagesContainer = document.getElementById('chat-messages');
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'message assistant';
  loadingDiv.id = 'loading-message';
  loadingDiv.innerHTML = `
    <div class="message-content">
      <div class="message-text">
        <i class="fas fa-spinner fa-spin"></i> Thinking...
      </div>
    </div>
  `;
  messagesContainer.appendChild(loadingDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function hideLoadingIndicator() {
  const loadingMessage = document.getElementById('loading-message');
  if (loadingMessage) {
    loadingMessage.remove();
  }
}

function sendMessage() {
  const message = document.getElementById('chat-input').value.trim();
  if (!message) return;

  // Add user message
  addMessage(message, 'user');

  // Clear input
  document.getElementById('chat-input').value = '';

  // Show loading indicator
  showLoadingIndicator();

  // Prepare request data
  const requestData = {
    message: message,
    api_key: StorageManager.getApiKey(),
  };

  // Send to backend
  fetch('/api/chat/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestData),
  })
    .then((response) => response.json())
    .then((data) => {
      hideLoadingIndicator();
      if (data.success) {
        addMessage(data.response, 'assistant');
        // Track usage
        const model = StorageManager.getModel();
        UsageTracker.incrementUsage(model);
      } else {
        addMessage('Error: ' + data.error, 'assistant');
      }
    })
    .catch((error) => {
      hideLoadingIndicator();
      addMessage('Error: Failed to send message', error);
    });
}

function sendMessageWithFile() {
  const message = document.getElementById('chat-input').value.trim();
  const apiKey = StorageManager.getApiKey();

  if (!message && !attachedFile) {
    return;
  }

  // Create form data for file upload
  const formData = new FormData();
  formData.append('message', message);
  formData.append('api_key', apiKey);

  if (attachedFile) {
    formData.append('file', attachedFile);
  }

  // Show user message
  addMessage(message, 'user');

  // Show loading indicator
  showLoadingIndicator();

  // Send to backend
  fetch('/api/chat/send-with-file', {
    method: 'POST',
    body: formData,
  })
    .then((response) => response.json())
    .then((data) => {
      hideLoadingIndicator();
      if (data.success) {
        addMessage(data.response, 'assistant');
        // Track usage
        const model = StorageManager.getModel();
        UsageTracker.incrementUsage(model);
      } else {
        addMessage('Error: ' + data.error, 'assistant');
      }
    })
    .catch((error) => {
      hideLoadingIndicator();
      addMessage('Error: Failed to send message', 'assistant');
    });

  // Clear input and remove file
  document.getElementById('chat-input').value = '';
  removeFile();
}

// Quick Actions
function quickAction(action) {
  const messages = {
    resume: 'Can you help me review and improve my resume?',
    cover: 'I need help writing a cover letter. Can you assist me?',
    interview: 'I have an interview coming up. Can you help me prepare?',
    career: 'I need career advice. Can you help me with my job search strategy?',
  };

  const message = messages[action];
  if (message) {
    document.getElementById('chat-input').value = message;
    sendMessage();
  }
}

// Chat controls
function toggleChat() {
  const chatPanel = document.getElementById('chat-panel');
  const reopenBtn = document.getElementById('chat-reopen-btn');

  if (window.innerWidth <= 768) {
    // Mobile behavior
    // The chat panel should always be visible on all screen sizes
  } else {
    // Desktop behavior
    if (chatPanel.classList.contains('collapsed')) {
      chatPanel.classList.remove('collapsed');
      if (reopenBtn) reopenBtn.style.display = 'none';
    } else {
      chatPanel.classList.add('collapsed');
      if (reopenBtn) reopenBtn.style.display = 'block';
    }
  }
}

function expandChat() {
  const chatPanel = document.getElementById('chat-panel');
  const reopenBtn = document.getElementById('chat-reopen-btn');

  if (window.innerWidth <= 768) {
    // Mobile behavior
    // The chat panel should always be visible on all screen sizes
  } else {
    // Desktop behavior
    chatPanel.classList.remove('collapsed');
    if (reopenBtn) reopenBtn.style.display = 'none';
  }
}

function enableChat() {
  // Enable chat input and buttons
  document.getElementById('chat-input').disabled = false;
  document.getElementById('send-btn').disabled = false;
  document.getElementById('attach-btn').disabled = false;
}

function disableChat() {
  // Disable chat input and buttons
  document.getElementById('chat-input').disabled = true;
  document.getElementById('send-btn').disabled = true;
  document.getElementById('attach-btn').disabled = true;
}

// Utility to show/hide storage options and buttons based on mode
function updateStorageOptionsUI(mode) {
  const devOption = document.getElementById('dev-storage-option');
  const devRadio = devOption.querySelector('input');
  const sessionRadio = document.querySelector(
    'input[name="storage-method"][value="sessionStorage"]',
  );
  const memoryRadio = document.querySelector('input[name="storage-method"][value="memory"]');
  const sessionOption = sessionRadio.closest('.radio-option');
  const memoryOption = memoryRadio.closest('.radio-option');
  const apiKeyInput = document.getElementById('api-key-input');
  const validateBtn = document.getElementById('validate-key-btn');
  const clearBtn = document.getElementById('clear-key-btn');

  // Always show dev option if sessionStorage or memory is selected
  const storageMethod = document.querySelector('input[name="storage-method"]:checked').value;
  if (
    storageMethod === 'sessionStorage' ||
    storageMethod === 'memory' ||
    mode === 'development' ||
    mode === 'user'
  ) {
    devOption.style.display = '';
  } else {
    devOption.style.display = 'none';
  }

  if (mode === 'development') {
    devRadio.checked = true;
    sessionRadio.checked = false;
    memoryRadio.checked = false;
    sessionOption.style.display = '';
    memoryOption.style.display = '';
    apiKeyInput.disabled = true;
    apiKeyInput.type = 'text';
    apiKeyInput.classList.add('dev-masked');
    if (validateBtn) validateBtn.style.display = 'none';
    if (clearBtn) clearBtn.style.display = 'none';
  } else if (mode === 'user') {
    devRadio.checked = false;
    sessionOption.style.display = '';
    memoryOption.style.display = '';
    apiKeyInput.disabled = false;
    apiKeyInput.type = 'password';
    apiKeyInput.classList.remove('dev-masked');
    apiKeyInput.value = '';
    if (validateBtn) validateBtn.style.display = '';
    if (clearBtn) clearBtn.style.display = '';
  } else {
    sessionOption.style.display = '';
    memoryOption.style.display = '';
    apiKeyInput.disabled = false;
    apiKeyInput.type = 'password';
    apiKeyInput.classList.remove('dev-masked');
    if (validateBtn) validateBtn.style.display = '';
    if (clearBtn) clearBtn.style.display = '';
  }
}

// Enhance storage method switching and API key auto-save
function setupStorageMethodListeners() {
  const devRadio = document.querySelector('input[name="storage-method"][value="development"]');
  const sessionRadio = document.querySelector(
    'input[name="storage-method"][value="sessionStorage"]',
  );
  const memoryRadio = document.querySelector('input[name="storage-method"][value="memory"]');
  const apiKeyInput = document.getElementById('api-key-input');
  const validateBtn = document.getElementById('validate-key-btn');
  const clearBtn = document.getElementById('clear-key-btn');
  const toggleBtn = document.getElementById('toggle-api-key');
  const devModeInfo = document.getElementById('dev-mode-info');
  const keyStatus = document.getElementById('key-status');

  function getCurrentApiKey() {
    // Try both session and memory
    const sessionKey = sessionStorage.getItem('gemini_api_key');
    const memoryKey = StorageManager.memoryStorage.getKey && StorageManager.memoryStorage.getKey();
    return sessionKey || memoryKey || '';
  }

  function enableApiKeyInput() {
    apiKeyInput.value = '';
    apiKeyInput.type = 'password';
    apiKeyInput.classList.remove('dev-masked');
    apiKeyInput.disabled = false;
    apiKeyInput.placeholder = 'Enter your API key';
    if (toggleBtn) {
      toggleBtn.style.display = 'flex';
      toggleBtn.disabled = false;
      toggleBtn.style.opacity = '1';
    }
    if (validateBtn) validateBtn.style.display = '';
    if (clearBtn) clearBtn.style.display = '';
    if (keyStatus) keyStatus.textContent = '';
  }

  function setDevModeUI() {
    fetch('/api/chat/development-key')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          window.devApiKey = data.full_key;
          apiKeyInput.value = data.masked_key;
          apiKeyInput.type = 'text';
          apiKeyInput.classList.add('dev-masked');
          apiKeyInput.disabled = true;
          apiKeyInput.placeholder = 'API key managed by server';
          if (toggleBtn) toggleBtn.style.display = 'none';
          if (validateBtn) validateBtn.style.display = 'none';
          if (clearBtn) clearBtn.style.display = 'none';
          if (devModeInfo) devModeInfo.style.display = 'block';
          if (keyStatus) keyStatus.style.display = 'none';
        }
      });
  }

  // Inline validation and auto-save
  apiKeyInput.addEventListener('input', function () {
    const apiKey = apiKeyInput.value.trim();
    const storageMethod = document.querySelector('input[name="storage-method"]:checked').value;
    const selectedModel = document.querySelector('input[name="ai-model"]:checked').value;
    if (storageMethod === 'development') return; // Never save in dev mode
    if (!apiKey) {
      if (keyStatus) {
        keyStatus.textContent = '';
        keyStatus.className = 'key-status';
      }
      // Do not switch to dev mode, just show empty/error
      return;
    }
    if (!apiKey.startsWith('AIza') || apiKey.length < 20) {
      if (keyStatus) {
        keyStatus.textContent =
          'Invalid API key. Must start with "AIza" and be at least 20 characters.';
        keyStatus.className = 'key-status error';
        keyStatus.style.display = '';
      }
      // Do not switch to dev mode, just show error
      return;
    }
    // Valid key: save and switch out of dev mode
    StorageManager.saveApiKey(apiKey, storageMethod);
    StorageManager.setModel(selectedModel);
    if (keyStatus) {
      keyStatus.textContent = `API key saved using ${storageMethod} storage`;
      keyStatus.className = 'key-status success';
      keyStatus.style.display = '';
    }
    if (devModeInfo) devModeInfo.style.display = 'none';
    enableChat();
  });
}

// === Model/Usage Badge Logic ===
function updateModelUsageBadge() {
  const badge = document.getElementById('model-usage-badge');
  const model = StorageManager.getModel();
  const modelInfo = MODEL_INFO[model];
  if (!badge || !modelInfo) return;

  // Create dropdown HTML with tooltips
  let optionsHtml = '';
  Object.keys(MODEL_INFO).forEach((modelKey) => {
    const info = MODEL_INFO[modelKey];
    const selected = modelKey === model ? 'selected' : '';
    optionsHtml += `<option value="${modelKey}" ${selected} title="${info.description}">${info.name}</option>`;
  });

  badge.innerHTML = `
    <select id="model-dropdown" class="model-dropdown" title="${modelInfo.description}">
      ${optionsHtml}
    </select>
  `;
  badge.style.display = 'flex';

  // Add event listener for model change
  const dropdown = badge.querySelector('#model-dropdown');
  if (dropdown) {
    dropdown.addEventListener('change', function () {
      const selectedModel = this.value;
      StorageManager.setModel(selectedModel);
      updateModelUsageBadge(); // Refresh the dropdown
    });
  }
}

// Patch into model/usage update flows
const origUpdateUsageInfo = updateUsageInfo;
updateUsageInfo = function (model) {
  origUpdateUsageInfo(model);
  updateModelUsageBadge();
};

// === Settings Panel UI Logic ===
// Group: Settings UI helpers
function updateSettingsPanelUI() {
  const storageMethod = document.querySelector('input[name="storage-method"]:checked').value;
  const apiKeyInput = document.getElementById('api-key-input');
  const validateBtn = document.getElementById('validate-key-btn');
  const clearBtn = document.getElementById('clear-key-btn');
  const clearApiKeyBtn = document.getElementById('clear-api-key-btn');
  const devModeInfo = document.getElementById('dev-mode-info');
  const settingsFields = document.getElementById('settings-fields');
  const usageInfo = document.getElementById('usage-info');
  // Show/hide dev mode info and fields
  if (storageMethod === 'development') {
    if (devModeInfo) devModeInfo.style.display = 'block';
    if (apiKeyInput) {
      apiKeyInput.disabled = true;
      apiKeyInput.type = 'text';
      apiKeyInput.classList.add('dev-masked');
    }
    if (validateBtn) validateBtn.style.display = 'none';
    if (clearBtn) clearBtn.style.display = 'none';
    if (clearApiKeyBtn) clearApiKeyBtn.style.display = 'none';
  } else {
    if (devModeInfo) devModeInfo.style.display = 'none';
    if (settingsFields) settingsFields.style.opacity = '1';
    if (apiKeyInput) {
      apiKeyInput.disabled = false;
      apiKeyInput.type = 'password';
      apiKeyInput.classList.remove('dev-masked');
    }
    if (validateBtn) validateBtn.style.display = '';
    if (clearBtn) clearBtn.style.display = '';
    // Show clear (X) button only if input has value
    if (clearApiKeyBtn) {
      clearApiKeyBtn.style.display =
        apiKeyInput && apiKeyInput.value && storageMethod !== 'development' ? '' : 'none';
    }
  }
  // Always show usage info
  if (usageInfo) usageInfo.style.display = '';
}
// === Settings event listeners ===
function setupSettingsPanelListeners() {
  const apiKeyInput = document.getElementById('api-key-input');
  const clearApiKeyBtn = document.getElementById('clear-api-key-btn');
  // Toggle clear (X) button on input
  if (apiKeyInput && clearApiKeyBtn) {
    apiKeyInput.addEventListener('input', function () {
      const storageMethod = document.querySelector('input[name="storage-method"]:checked').value;
      clearApiKeyBtn.style.display =
        apiKeyInput.value && storageMethod !== 'development' ? '' : 'none';
    });
    clearApiKeyBtn.addEventListener('click', function () {
      apiKeyInput.value = '';
      clearApiKeyBtn.style.display = 'none';
      apiKeyInput.focus();
    });
  }
  // Listen for storage method changes
  const storageRadios = document.querySelectorAll('input[name="storage-method"]');
  storageRadios.forEach((radio) => {
    radio.addEventListener('change', updateSettingsPanelUI);
  });
}

// === Settings panel open logic ===
function openSettings() {
  const devOption = document.getElementById('dev-storage-option');
  const method = sessionStorage.getItem('gemini_api_key_method');
  if (devOption) {
    if (method === 'sessionStorage' || method === 'memory') {
      devOption.style.display = '';
    } else {
      devOption.style.display = 'none';
    }
  }
  const messagesArea = document.getElementById('chat-messages');
  const settingsPanel = document.getElementById('chat-settings-panel');
  const clearApiKeyBtn = document.getElementById('clear-api-key-btn');
  if (!messagesArea || !settingsPanel) return;
  if (settingsPanel.style.display === 'block') {
    // If open, close it
    messagesArea.style.display = 'block';
    settingsPanel.style.display = 'none';
    return;
  }
  // If closed, open it
  messagesArea.style.display = 'none';
  settingsPanel.style.display = 'block';

  // Restore storage method selection from sessionStorage
  const devRadio = document.querySelector('input[name="storage-method"][value="development"]');
  const sessionRadio = document.querySelector(
    'input[name="storage-method"][value="sessionStorage"]',
  );
  const memoryRadio = document.querySelector('input[name="storage-method"][value="memory"]');
  const apiKeyInput = document.getElementById('api-key-input');
  const keyStatus = document.getElementById('key-status');
  const devModeInfo = document.getElementById('dev-mode-info');
  document
    .querySelectorAll('.storage-options .radio-option')
    .forEach((o) => o.classList.remove('selected'));
  if (method === 'memory') {
    memoryRadio.checked = true;
    memoryRadio.closest('.radio-option').classList.add('selected');
    apiKeyInput.disabled = false;
    apiKeyInput.type = 'password';
    apiKeyInput.classList.remove('dev-masked');
    apiKeyInput.placeholder = 'Enter your API key';
    const key = StorageManager.memoryStorage.getKey && StorageManager.memoryStorage.getKey();
    console.log('[Memory Mode] Current in-memory API key:', key);
    apiKeyInput.value = key || '';
    if (keyStatus) keyStatus.textContent = '';
    if (devModeInfo) devModeInfo.style.display = 'none';
    const toggleBtn = document.getElementById('toggle-api-key');
    if (toggleBtn) {
      toggleBtn.style.display = 'flex';
      toggleBtn.disabled = false;
      toggleBtn.style.opacity = '1';
    }
    return;
  }
  if (method === 'sessionStorage') {
    sessionRadio.checked = true;
    sessionRadio.closest('.radio-option').classList.add('selected');
    apiKeyInput.disabled = false;
    apiKeyInput.type = 'password';
    apiKeyInput.classList.remove('dev-masked');
    apiKeyInput.placeholder = 'Enter your API key';
    const key = sessionStorage.getItem('gemini_api_key');
    apiKeyInput.value = key || '';
    if (keyStatus) keyStatus.textContent = '';
    if (devModeInfo) devModeInfo.style.display = 'none';
    const toggleBtn = document.getElementById('toggle-api-key');
    if (toggleBtn) {
      toggleBtn.style.display = 'flex';
      toggleBtn.disabled = false;
      toggleBtn.style.opacity = '1';
    }
    return;
  }
  // Default to development mode
  devRadio.checked = true;
  devRadio.closest('.radio-option').classList.add('selected');
  fetch('/api/chat/development-key')
    .then((r) => r.json())
    .then((data) => {
      if (data.success) {
        window.devApiKey = data.full_key;
        apiKeyInput.value = data.masked_key;
        apiKeyInput.type = 'text';
        apiKeyInput.classList.add('dev-masked');
        apiKeyInput.disabled = true;
        apiKeyInput.placeholder = 'API key managed by server';
        if (devModeInfo) devModeInfo.style.display = 'block';
        if (keyStatus) keyStatus.style.display = 'none';
      }
    });

  // Consolidate dev mode info and key status
  const isDev = isDevelopmentMode();
  if (isDev) {
    if (devModeInfo) {
      devModeInfo.style.display = 'block';
      devModeInfo.textContent =
        'Development Mode: API key is automatically managed by the server and is valid. No settings needed.';
    }
    if (keyStatus) {
      keyStatus.style.display = 'none';
    }
    // Ensure Development storage is selected in UI
    const devRadio = document.querySelector('input[name="storage-method"][value="development"]');
    if (devRadio) devRadio.checked = true;
    document.querySelectorAll('.storage-options .radio-option').forEach((option) => {
      if (option.getAttribute('data-storage') === 'development') {
        option.classList.add('selected');
      } else {
        option.classList.remove('selected');
      }
    });
  } else {
    if (devModeInfo) devModeInfo.style.display = 'none';
    if (keyStatus) keyStatus.style.display = '';
  }

  console.log('Messages area:', messagesArea);
  console.log('Settings panel:', settingsPanel);
  console.log('Is development mode:', isDevelopmentMode());

  if (!messagesArea || !settingsPanel) {
    console.error('Required elements not found');
    return;
  }

  // Hide messages and show settings panel
  // messagesArea.style.display = 'none'; // This line is now handled by the toggle logic
  // settingsPanel.style.display = 'block'; // This line is now handled by the toggle logic

  console.log('Settings panel display style:', settingsPanel.style.display);

  // Show/hide development mode info
  // const devModeInfo = document.getElementById('dev-mode-info'); // This line is now handled by the consolidation
  // if (devModeInfo) { // This line is now handled by the consolidation
  //   devModeInfo.style.display = isDevelopmentMode() ? 'block' : 'none'; // This line is now handled by the consolidation
  //   console.log('Dev mode info display:', devModeInfo.style.display); // This line is now handled by the consolidation
  // }

  // Show settings fields in development mode for testing
  const settingsFields = document.getElementById('settings-fields');
  if (settingsFields) {
    settingsFields.style.display = 'block';
    console.log('Settings fields display:', settingsFields.style.display);
  }

  loadCurrentSettings();
  console.log('Settings panel opened successfully');

  // Add Gemini API Status link if not already present
  if (settingsPanel && !document.getElementById('gemini-status-link')) {
    const statusLink = document.createElement('div');
    statusLink.id = 'gemini-status-link';
    statusLink.style.marginTop = '24px';
    statusLink.innerHTML = `
      <hr style="margin: 16px 0;">
      <div style="font-size: 13px; color: #888;">
        <b>Having issues?</b><br>
        Check <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a> or <a href="https://status.cloud.google.com/incident/zall" target="_blank" rel="noopener noreferrer">Gemini API Status</a> for service status and usage.<br>
        <a href="https://ai.google.dev/gemini-api/docs/rate-limits" target="_blank" rel="noopener noreferrer">Gemini API Rate Limits</a>
      </div>
    `;
    settingsPanel.appendChild(statusLink);
  }
  setupStorageMethodListeners();
  updateModelUsageBadge(); // Initial update
  // Also update on model change
  const modelRadios = document.querySelectorAll('input[name="ai-model"]');
  modelRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      updateModelUsageBadge();
    });
  });

  // Model panel selection logic
  document.querySelectorAll('.model-options .radio-option').forEach((option) => {
    option.addEventListener('click', function (e) {
      // Prevent double toggling if clicking the radio directly
      if (e.target.tagName === 'INPUT') return;
      document
        .querySelectorAll('.model-options .radio-option')
        .forEach((o) => o.classList.remove('selected'));
      this.classList.add('selected');
      const radio = this.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
    // Set initial selected state
    if (option.querySelector('input[type="radio"]').checked) {
      option.classList.add('selected');
    }
  });

  let lastUserApiKey = '';

  // Storage method panel selection logic with confirmation and input handling
  document.querySelectorAll('.storage-options .radio-option').forEach((option) => {
    option.addEventListener('click', function (e) {
      if (e.target.tagName === 'INPUT') return;
      const storage = this.getAttribute('data-storage');
      const devRadio = document.querySelector('input[name="storage-method"][value="development"]');
      const sessionRadio = document.querySelector(
        'input[name="storage-method"][value="sessionStorage"]',
      );
      const memoryRadio = document.querySelector('input[name="storage-method"][value="memory"]');
      const apiKeyInput = document.getElementById('api-key-input');
      const keyStatus = document.getElementById('key-status');
      const devModeInfo = document.getElementById('dev-mode-info');
      const wasDev = apiKeyInput.disabled;
      const wasSession = sessionRadio.checked;
      const wasMemory = memoryRadio.checked;
      // If switching from dev to user storage
      if (storage !== 'development' && wasDev) {
        const confirmed = window.confirm(
          'Are you sure you want to switch from Development mode? You will need to enter a valid API key.',
        );
        if (!confirmed) return;
        // Enable input and restore last user value
        apiKeyInput.disabled = false;
        apiKeyInput.type = 'password';
        apiKeyInput.classList.remove('dev-masked');
        apiKeyInput.placeholder = 'Enter your API key';
        apiKeyInput.value = lastUserApiKey;
        if (keyStatus) keyStatus.textContent = '';
        if (devModeInfo) devModeInfo.style.display = 'none';
        // Set storage method in sessionStorage
        sessionStorage.setItem('gemini_api_key_method', storage);
        // Clear dev mode key from sessionStorage
        sessionStorage.removeItem('gemini_api_key');
      }
      // If switching from user storage to dev
      if (storage === 'development' && !wasDev) {
        const currentKey = apiKeyInput.value.trim();
        if (currentKey && currentKey.startsWith('AIza')) {
          const confirmed = window.confirm(
            'Are you sure you want to switch to Development mode? Your current API key will be cleared from browser storage, but will be restored if you switch back.',
          );
          if (!confirmed) return;
          lastUserApiKey = currentKey;
        }
        // Set dev mode UI
        fetch('/api/chat/development-key')
          .then((r) => r.json())
          .then((data) => {
            if (data.success) {
              window.devApiKey = data.full_key;
              apiKeyInput.value = data.masked_key;
              apiKeyInput.type = 'text';
              apiKeyInput.classList.add('dev-masked');
              apiKeyInput.disabled = true;
              apiKeyInput.placeholder = 'API key managed by server';
              if (devModeInfo) devModeInfo.style.display = 'block';
              if (keyStatus) keyStatus.style.display = 'none';
              // Clear session keys
              sessionStorage.removeItem('gemini_api_key');
              sessionStorage.removeItem('gemini_api_key_method');
            }
          });
      }
      // If switching from session to memory, remove session key but set method to memory
      if (storage === 'memory' && wasSession) {
        sessionStorage.removeItem('gemini_api_key');
        sessionStorage.setItem('gemini_api_key_method', 'memory');
      }
      // If switching from memory to session, set both in sessionStorage
      if (storage === 'sessionStorage' && wasMemory) {
        const key = apiKeyInput.value.trim();
        if (key && key.startsWith('AIza')) {
          sessionStorage.setItem('gemini_api_key', key);
          sessionStorage.setItem('gemini_api_key_method', 'sessionStorage');
        }
      }
      // If switching between session and memory, just move the key
      if ((storage === 'sessionStorage' && wasMemory) || (storage === 'memory' && wasSession)) {
        // Move key between storages
        const key = apiKeyInput.value.trim();
        if (key && key.startsWith('AIza')) {
          StorageManager.saveApiKey(key, storage);
          if (keyStatus) {
            keyStatus.textContent = `API key saved using ${storage} storage`;
            keyStatus.className = 'key-status success';
            keyStatus.style.display = '';
          }
        }
      }
      // Update UI selection
      document
        .querySelectorAll('.storage-options .radio-option')
        .forEach((o) => o.classList.remove('selected'));
      this.classList.add('selected');
      const radio = this.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
    // Set initial selected state
    if (option.querySelector('input[type="radio"]').checked) {
      option.classList.add('selected');
    }
  });

  const expandBtn = document.getElementById('expand-chat-btn');
  const collapseBtn = document.getElementById('collapse-chat-btn');
  const chatPanel = document.getElementById('chat-panel');

  if (expandBtn) {
    expandBtn.addEventListener('click', function () {
      let maxWidth = ChatPanelDragger.maxWidth;
      if (window.innerWidth >= 1400) maxWidth = 800;
      chatPanel.style.width = maxWidth + 'px';
      if (window.innerWidth >= 768) {
        document.body.style.gridTemplateColumns = `240px 1fr ${maxWidth}px`;
      }
      ChatPanelDragger.saveWidth(maxWidth);
    });
  }

  if (collapseBtn) {
    collapseBtn.addEventListener('click', function () {
      const minWidth = ChatPanelDragger.minWidth;
      chatPanel.style.width = minWidth + 'px';
      if (window.innerWidth >= 768) {
        document.body.style.gridTemplateColumns = `240px 1fr ${minWidth}px`;
      }
      ChatPanelDragger.saveWidth(minWidth);
    });
  }

  if (apiKeyInput && clearApiKeyBtn) {
    apiKeyInput.addEventListener('input', function () {
      updateSettingsPanelUI();
    });
    updateSettingsPanelUI();
    clearApiKeyBtn.addEventListener('click', function () {
      apiKeyInput.value = '';
      updateSettingsPanelUI();
      const storageMethod = document.querySelector('input[name="storage-method"]:checked').value;
      if (storageMethod === 'sessionStorage') {
        sessionStorage.removeItem('gemini_api_key');
        sessionStorage.removeItem('gemini_api_key_valid');
        sessionStorage.removeItem('gemini_api_key_timestamp');
      } else if (storageMethod === 'memory') {
        if (StorageManager.memoryStorage.clear) StorageManager.memoryStorage.clear();
      }
      const keyStatus = document.getElementById('key-status');
      if (keyStatus) {
        keyStatus.textContent = '';
        keyStatus.className = 'key-status';
      }
    });
  }
}

// API Key Toggle Functionality
function toggleApiKeyVisibility() {
  console.log('Toggle API key visibility called');
  const apiKeyInput = document.getElementById('api-key-input');
  const toggleBtn = document.getElementById('toggle-api-key');
  const icon = toggleBtn.querySelector('i');

  console.log('API key input:', apiKeyInput);
  console.log('Toggle button:', toggleBtn);
  console.log('Icon:', icon);

  // Check if we're in development mode
  const isDev = isDevelopmentMode();

  if (isDev && window.devApiKey) {
    // In development mode, toggle between masked and unmasked
    const maskedKey = maskApiKey(window.devApiKey);
    if (apiKeyInput.value === maskedKey) {
      // Currently showing masked, show unmasked
      apiKeyInput.value = window.devApiKey;
      icon.className = 'fas fa-eye-slash';
      toggleBtn.title = 'Hide API key';
      console.log('API key now visible (unmasked)');
    } else {
      // Currently showing unmasked, show masked
      apiKeyInput.value = maskedKey;
      icon.className = 'fas fa-eye';
      toggleBtn.title = 'Show API key';
      console.log('API key now hidden (masked)');
    }
  } else {
    // Normal mode - toggle input type
    if (apiKeyInput.type === 'password') {
      // Show the API key
      apiKeyInput.type = 'text';
      icon.className = 'fas fa-eye-slash';
      toggleBtn.title = 'Hide API key';
      console.log('API key now visible');
    } else {
      // Hide the API key
      apiKeyInput.type = 'password';
      icon.className = 'fas fa-eye';
      toggleBtn.title = 'Show API key';
      console.log('API key now hidden');
    }
  }
}

function addSystemErrorMessage(message) {
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;
  const errorDiv = document.createElement('div');
  errorDiv.className = 'chat-system-error';
  errorDiv.innerHTML = `<span class="error-icon">&#9888;</span> ${message}`;
  chatMessages.appendChild(errorDiv);
}

// Export functions for global access
window.openSettings = openSettings;
window.closeSettings = closeSettings;
window.validateAndSaveKey = validateAndSaveKey;
window.clearApiKey = clearApiKey;
window.copyMessage = copyMessage;
window.toggleFileInput = toggleFileInput;
window.handleFileSelect = handleFileSelect;
window.removeFile = removeFile;
window.sendMessage = sendMessage;
window.quickAction = quickAction;
window.toggleApiKeyVisibility = toggleApiKeyVisibility;

document.addEventListener('DOMContentLoaded', function () {
  // Initialize development mode
  initializeDevelopmentMode();

  // Initialize chat panel draggable functionality
  ChatPanelDragger.init();

  // Set up API key toggle button
  const toggleBtn = document.getElementById('toggle-api-key');
  if (toggleBtn) {
    console.log('Toggle button found:', toggleBtn);
    toggleBtn.addEventListener('click', toggleApiKeyVisibility);
  } else {
    console.log('Toggle button not found');
  }

  // Set up event listeners
  const chatInput = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-btn');
  const apiKeyInput = document.getElementById('api-key-input');
  const clearApiKeyBtn = document.getElementById('clear-api-key-btn');

  // Send message on Enter (Shift+Enter for new line)
  chatInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (attachedFile) {
        sendMessageWithFile();
      } else {
        sendMessage();
      }
    }
  });

  // Send button click
  sendBtn.addEventListener('click', function () {
    if (attachedFile) {
      sendMessageWithFile();
    } else {
      sendMessage();
    }
  });

  // Auto-resize textarea
  chatInput.addEventListener('input', function () {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 120) + 'px';
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', function (e) {
    // Escape key to close settings
    if (e.key === 'Escape') {
      const settingsPanel = document.getElementById('chat-settings-panel');
      if (settingsPanel && settingsPanel.style.display === 'block') {
        closeSettings();
      }
    }
  });

  // Check if chat should be enabled
  if (isDevelopmentMode() || StorageManager.isKeyValid()) {
    enableChat();
  } else {
    disableChat();
  }

  // Add welcome message if no messages exist and settings panel is not showing
  const messagesArea = document.getElementById('chat-messages');
  const settingsPanel = document.getElementById('chat-settings-panel');
  if (
    messagesArea &&
    messagesArea.children.length === 0 &&
    settingsPanel.style.display === 'none'
  ) {
    const welcomeMessage = createMessage(
      "Hello! I'm your AI job application assistant. I can help you with resume reviews, cover letters, interview prep, and career advice. Click the settings gear to configure your API key.",
      'assistant',
      new Date().toLocaleTimeString(),
    );
    messagesArea.appendChild(welcomeMessage);
  }
  setupStorageMethodListeners();
  updateModelUsageBadge(); // Initial update
  // Also update on model change
  const modelRadios = document.querySelectorAll('input[name="ai-model"]');
  modelRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      updateModelUsageBadge();
    });
  });
});
