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
  console.log('Opening settings panel...');
  const isDev = isDevelopmentMode();
  const messagesArea = document.getElementById('chat-messages');
  const settingsPanel = document.getElementById('chat-settings-panel');

  console.log('Messages area:', messagesArea);
  console.log('Settings panel:', settingsPanel);
  console.log('Is development mode:', isDev);

  if (!messagesArea || !settingsPanel) {
    console.error('Required elements not found');
    return;
  }

  // Hide messages and show settings panel
  messagesArea.style.display = 'none';
  settingsPanel.style.display = 'block';

  console.log('Settings panel display style:', settingsPanel.style.display);

  // Show/hide development mode info
  const devModeInfo = document.getElementById('dev-mode-info');
  if (devModeInfo) {
    devModeInfo.style.display = isDev ? 'block' : 'none';
    console.log('Dev mode info display:', devModeInfo.style.display);
  }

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
function clearChat() {
  const messagesContainer = document.getElementById('chat-messages');
  messagesContainer.innerHTML = '';
}

function toggleChat() {
  const chatPanel = document.getElementById('chat-panel');
  const reopenBtn = document.getElementById('chat-reopen-btn');

  if (chatPanel.classList.contains('collapsed')) {
    // Expand the chat
    chatPanel.classList.remove('collapsed');
    reopenBtn.style.display = 'none';
  } else {
    // Collapse the chat
    chatPanel.classList.add('collapsed');
    reopenBtn.style.display = 'flex';
  }
}

function expandChat() {
  const chatPanel = document.getElementById('chat-panel');
  const reopenBtn = document.getElementById('chat-reopen-btn');

  chatPanel.classList.remove('collapsed');
  reopenBtn.style.display = 'none';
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

  if (mode === 'development') {
    devOption.style.display = '';
    devRadio.checked = true;
    sessionRadio.checked = false;
    memoryRadio.checked = false;
    sessionOption.style.display = '';
    memoryOption.style.display = '';
    apiKeyInput.disabled = true;
    apiKeyInput.type = 'text';
    apiKeyInput.classList.add('dev-masked');
    validateBtn.style.display = 'none';
    clearBtn.style.display = 'none';
  } else if (mode === 'user') {
    devOption.style.display = '';
    devRadio.checked = false;
    sessionOption.style.display = '';
    memoryOption.style.display = '';
    apiKeyInput.disabled = false;
    apiKeyInput.type = 'password';
    apiKeyInput.classList.remove('dev-masked');
    apiKeyInput.value = '';
    validateBtn.style.display = '';
    clearBtn.style.display = '';
  } else {
    devOption.style.display = 'none';
    sessionOption.style.display = '';
    memoryOption.style.display = '';
    apiKeyInput.disabled = false;
    apiKeyInput.type = 'password';
    apiKeyInput.classList.remove('dev-masked');
    validateBtn.style.display = '';
    clearBtn.style.display = '';
  }
}

// Add event listeners for storage method changes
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

  if (devRadio) {
    devRadio.addEventListener('change', function () {
      if (this.checked) {
        // Switch to development mode UI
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
              validateBtn.style.display = 'none';
              clearBtn.style.display = 'none';
            }
          });
      }
    });
  }
  if (sessionRadio) {
    sessionRadio.addEventListener('change', function () {
      if (this.checked) {
        // Switch to user mode UI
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
        validateBtn.style.display = '';
        clearBtn.style.display = '';
      }
    });
  }
  if (memoryRadio) {
    memoryRadio.addEventListener('change', function () {
      if (this.checked) {
        // Switch to user mode UI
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
        validateBtn.style.display = '';
        clearBtn.style.display = '';
      }
    });
  }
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

// Event listeners
document.addEventListener('DOMContentLoaded', function () {
  // Initialize development mode
  initializeDevelopmentMode();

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
window.clearChat = clearChat;
window.toggleChat = toggleChat;
window.expandChat = expandChat;
window.toggleApiKeyVisibility = toggleApiKeyVisibility;
