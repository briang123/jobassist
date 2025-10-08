// Feature Flags Configuration (fallback if not set globally)
if (typeof window.FEATURE_FLAGS === 'undefined') {
  window.FEATURE_FLAGS = {
    CHROME_EXTENSION: false,
    HIDE_DEPRECATED_MODELS: true, // Set to true to hide deprecated AI models
  };
}

// Model Information
const MODEL_INFO = {
  'gemini-2.5-flash': {
    name: 'Gemini 2.5 Flash',
    default: true,
    description: 'Latest model, 1M tokens, cost-efficient',
    inputTokens: 1000000,
    outputTokens: 1000000,
    speed: 'Fastest',
    bestFor: 'General chat, quick responses, high volume tasks',
    freeTierLimits: '15 RPM, 1,500 requests/day',
    url: 'https://ai.google.dev/gemini-api/docs/models',
    // Detailed pricing information
    pricing: {
      inputTokens: {
        '<=200K': 1.25,
        '>200K': 2.5,
      },
      outputTokens: {
        '<=200K': 10.0,
        '>200K': 15.0,
      },
    },
    // Detailed capabilities
    capabilities: {
      coding: true,
      reasoning: true,
      multimodal: true,
      longContext: true,
    },
    useCases: [
      'Fast resume reviews',
      'Cover letter help',
      'Quick career advice',
      'High volume tasks',
      'Real-time streaming',
    ],
    knowledgeCutoff: 'Jan 2025',
    rateLimit: '150 RPM',
    latency: 'Fast',
  },
  'gemini-2.5-pro': {
    name: 'Gemini 2.5 Pro',
    default: false,
    description: 'Most capable, 2M tokens, complex reasoning',
    inputTokens: 2000000,
    outputTokens: 2000000,
    speed: 'Slower but most capable',
    bestFor: 'Complex reasoning, detailed analysis',
    freeTierLimits: '2 RPM, 50 requests/day',
    url: 'https://ai.google.dev/gemini-api/docs/models',
    // Detailed pricing information
    pricing: {
      inputTokens: {
        '<=200K': 1.25,
        '>200K': 2.5,
      },
      outputTokens: {
        '<=200K': 10.0,
        '>200K': 15.0,
      },
    },
    // Detailed capabilities
    capabilities: {
      coding: true,
      reasoning: true,
      multimodal: true,
      longContext: true,
    },
    useCases: [
      'Detailed resume analysis',
      'Complex interview prep',
      'Career strategy',
      'Reason over complex problems',
      'Tackle difficult code, math and STEM problems',
      'Analyze large datasets, codebases or documents',
    ],
    knowledgeCutoff: 'Jan 2025',
    rateLimit: '150 RPM',
    latency: 'Moderate',
  },
  'gemini-2.0-flash': {
    name: 'Gemini 2.0 Flash',
    default: false,
    description: 'Previous generation, 1M tokens, good performance',
    inputTokens: 1000000,
    outputTokens: 1000000,
    speed: 'Fast',
    bestFor: 'General tasks, good performance',
    freeTierLimits: '15 RPM, 1,500 requests/day',
    url: 'https://ai.google.dev/gemini-api/docs/models',
    // Detailed pricing information
    pricing: {
      inputTokens: {
        '<=200K': 1.25,
        '>200K': 2.5,
      },
      outputTokens: {
        '<=200K': 10.0,
        '>200K': 15.0,
      },
    },
    // Detailed capabilities
    capabilities: {
      coding: true,
      reasoning: true,
      multimodal: true,
      longContext: true,
    },
    useCases: [
      'Balanced job search help',
      'Moderate complexity tasks',
      'General chat',
      'Quick responses',
    ],
    knowledgeCutoff: 'Jan 2025',
    rateLimit: '150 RPM',
    latency: 'Fast',
  },
  'gemini-1.5-flash': {
    name: 'Gemini 1.5 Flash (Deprecated)',
    default: false,
    description: 'DEPRECATED - Fastest, 1M tokens, best for general use',
    inputTokens: 1000000,
    outputTokens: 1000000,
    speed: 'Fastest',
    bestFor: 'General chat, quick responses, development',
    freeTierLimits: '15 RPM, 1,500 requests/day',
    url: 'https://console.cloud.google.com/vertex-ai/publishers/google/model-garden/gemini-1.5-flash-002',
    deprecated: true,
    // Detailed pricing information
    pricing: {
      inputTokens: {
        '<=200K': 1.25,
        '>200K': 2.5,
      },
      outputTokens: {
        '<=200K': 10.0,
        '>200K': 15.0,
      },
    },
    // Detailed capabilities
    capabilities: {
      coding: true,
      reasoning: true,
      multimodal: true,
      longContext: true,
    },
    useCases: [
      'Fast resume reviews',
      'Cover letter help',
      'Quick career advice',
      'Development tasks',
    ],
    knowledgeCutoff: 'Jan 2025',
    rateLimit: '150 RPM',
    latency: 'Fast',
  },
  'gemini-1.5-pro': {
    name: 'Gemini 1.5 Pro (Deprecated)',
    default: false,
    description: 'DEPRECATED - Most capable, 2M tokens, complex reasoning',
    inputTokens: 2000000,
    outputTokens: 2000000,
    speed: 'Slower but more capable',
    bestFor: 'Complex reasoning, detailed analysis',
    freeTierLimits: '2 RPM, 50 requests/day',
    url: 'https://console.cloud.google.com/vertex-ai/publishers/google/model-garden/gemini-1.5-pro-002',
    deprecated: true,
    // Detailed pricing information
    pricing: {
      inputTokens: {
        '<=200K': 1.25,
        '>200K': 2.5,
      },
      outputTokens: {
        '<=200K': 10.0,
        '>200K': 15.0,
      },
    },
    // Detailed capabilities
    capabilities: {
      coding: true,
      reasoning: true,
      multimodal: true,
      longContext: true,
    },
    useCases: [
      'Detailed resume analysis',
      'Complex interview prep',
      'Career strategy',
      'Complex reasoning tasks',
    ],
    knowledgeCutoff: 'Jan 2025',
    rateLimit: '150 RPM',
    latency: 'Moderate',
  },
  'gemini-1.0-pro': {
    name: 'Gemini 1.0 Pro (Deprecated)',
    default: false,
    description: 'DEPRECATED - Balanced, 30K tokens, moderate complexity',
    inputTokens: 32000,
    outputTokens: 32000,
    speed: 'Balanced performance',
    bestFor: 'General tasks, moderate complexity',
    freeTierLimits: 'Not available in current API',
    url: 'https://console.cloud.google.com/vertex-ai/publishers/google/model-garden/gemini-pro',
    deprecated: true,
    // Detailed pricing information
    pricing: {
      inputTokens: {
        '<=200K': 1.25,
        '>200K': 2.5,
      },
      outputTokens: {
        '<=200K': 10.0,
        '>200K': 15.0,
      },
    },
    // Detailed capabilities
    capabilities: {
      coding: true,
      reasoning: true,
      multimodal: true,
      longContext: false,
    },
    useCases: ['Balanced job search help', 'Moderate complexity tasks', 'General chat'],
    knowledgeCutoff: 'Jan 2025',
    rateLimit: '150 RPM',
    latency: 'Balanced',
  },
};

// Model Popover Manager
const ModelPopoverManager = {
  currentPopover: null,

  init() {
    this.generateModelOptions();
    this.setupPopoverListeners();
  },

  generateModelOptions() {
    const container = document.getElementById('model-options-container');
    if (!container) return;

    container.innerHTML = '';

    // Debug logging
    console.log('Feature flags available:', typeof window.FEATURE_FLAGS !== 'undefined');
    console.log('HIDE_DEPRECATED_MODELS:', window.FEATURE_FLAGS?.HIDE_DEPRECATED_MODELS);

    // Filter models based on feature flag
    const modelsToShow = Object.entries(MODEL_INFO).filter(([modelKey, modelInfo]) => {
      // If HIDE_DEPRECATED_MODELS is true and model is deprecated, hide it
      if (window.FEATURE_FLAGS?.HIDE_DEPRECATED_MODELS && modelInfo.deprecated) {
        console.log('Hiding deprecated model:', modelKey);
        return false;
      }
      return true;
    });

    console.log('Models to show:', modelsToShow.length, 'out of', Object.keys(MODEL_INFO).length);

    modelsToShow.forEach(([modelKey, modelInfo]) => {
      const modelElement = this.createModelOption(modelKey, modelInfo);
      container.appendChild(modelElement);
    });

    // Set default model
    this.setDefaultModel();
  },

  createModelOption(modelKey, modelInfo) {
    const label = document.createElement('label');
    label.className = 'radio-option';
    label.setAttribute('data-model', modelKey);

    if (modelInfo.deprecated) {
      label.classList.add('deprecated');
    }

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'ai-model';
    input.value = modelKey;
    if (modelInfo.default) {
      input.checked = true;
    }

    const radioLabel = document.createElement('span');
    radioLabel.className = 'radio-label';

    const modelHeader = document.createElement('div');
    modelHeader.className = 'model-header';

    const modelName = document.createElement('strong');
    modelName.textContent = modelInfo.name;
    modelName.className = 'model-name';
    modelName.setAttribute('data-model-key', modelKey);

    const infoLink = document.createElement('a');
    infoLink.href = modelInfo.url;
    infoLink.target = '_blank';
    infoLink.rel = 'noopener noreferrer';
    infoLink.textContent = 'More info';

    const description = document.createElement('small');
    description.textContent = modelInfo.description;

    modelHeader.appendChild(modelName);
    modelHeader.appendChild(infoLink);
    radioLabel.appendChild(modelHeader);
    radioLabel.appendChild(description);
    label.appendChild(input);
    label.appendChild(radioLabel);

    return label;
  },

  setupPopoverListeners() {
    document.addEventListener('mouseover', (e) => {
      if (e.target.classList.contains('model-name')) {
        const modelKey = e.target.getAttribute('data-model-key');
        if (modelKey && MODEL_INFO[modelKey]) {
          this.showPopover(e.target, MODEL_INFO[modelKey]);
        }
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target.classList.contains('model-name')) {
        this.hidePopover();
      }
    });
  },

  showPopover(element, modelInfo) {
    this.hidePopover();

    const popover = document.createElement('div');
    popover.className = 'model-popover';
    popover.innerHTML = this.generatePopoverContent(modelInfo);

    document.body.appendChild(popover);

    // Position the popover with smart positioning
    this.positionPopover(popover, element);

    this.currentPopover = popover;
  },

  positionPopover(popover, element) {
    const rect = element.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = rect.right + 10;
    let top = rect.top;

    // Check if popover would go off the right edge
    if (left + popoverRect.width > viewportWidth - 20) {
      left = rect.left - popoverRect.width - 10;
    }

    // Check if popover would go off the bottom edge
    if (top + popoverRect.height > viewportHeight - 20) {
      top = viewportHeight - popoverRect.height - 20;
    }

    // Ensure popover doesn't go off the top edge
    if (top < 20) {
      top = 20;
    }

    // Ensure popover doesn't go off the left edge
    if (left < 20) {
      left = 20;
    }

    popover.style.position = 'fixed';
    popover.style.left = left + 'px';
    popover.style.top = top + 'px';
    popover.style.zIndex = '10000';
  },

  hidePopover() {
    if (this.currentPopover) {
      this.currentPopover.remove();
      this.currentPopover = null;
    }
  },

  generatePopoverContent(modelInfo) {
    const isDeprecated = modelInfo.deprecated;
    const deprecatedClass = isDeprecated ? 'deprecated' : '';

    return `
      <div class="model-popover-content ${deprecatedClass}">
        <div class="popover-header">
          <h3>${modelInfo.name}</h3>
          ${isDeprecated ? '<span class="deprecated-badge">Deprecated</span>' : ''}
        </div>
        
        <div class="popover-section">
          <h4><i class="fas fa-star"></i> Free Tier</h4>
          <div class="free-tier-info">
            <div class="free-tier-limit">${modelInfo.freeTierLimits}</div>
            <small class="free-tier-note">Daily limits for free tier usage</small>
          </div>
        </div>

        <div class="popover-section">
          <h4><i class="fas fa-dollar-sign"></i> API Pricing</h4>
          <div class="pricing-info">
            <div class="pricing-row">
              <span class="pricing-label">≤200K tokens:</span>
              <span class="pricing-value">Input $${
                modelInfo.pricing.inputTokens['<=200K']
              }, Output $${modelInfo.pricing.outputTokens['<=200K']}</span>
            </div>
            <div class="pricing-row">
              <span class="pricing-label">>200K tokens:</span>
              <span class="pricing-value">Input $${
                modelInfo.pricing.inputTokens['>200K']
              }, Output $${modelInfo.pricing.outputTokens['>200K']}</span>
            </div>
            <small class="pricing-note">(API pricing per 1M tokens, UI remains free of charge)</small>
          </div>
        </div>

        <div class="popover-section">
          <h4><i class="fas fa-cog"></i> Capabilities</h4>
          <div class="capabilities-list">
            ${[
              modelInfo.capabilities.coding ? 'Coding' : '',
              modelInfo.capabilities.reasoning ? 'Reasoning' : '',
              modelInfo.capabilities.multimodal ? 'Multimodal understanding' : '',
              modelInfo.capabilities.longContext ? 'Long context' : '',
            ]
              .filter(Boolean)
              .join(', ')}
          </div>
        </div>

        <div class="popover-section">
          <h4><i class="fas fa-user"></i> Use Cases</h4>
          <ul class="use-cases-list">
            ${modelInfo.useCases.map((useCase) => `${useCase}`).join(', ')}
          </ul>
        </div>

        <div class="popover-footer">
          <div class="footer-row">
            <span class="footer-label">Knowledge cutoff:</span>
            <span class="footer-value">${modelInfo.knowledgeCutoff}</span>
          </div>
          <div class="footer-row">
            <span class="footer-label">Rate limits:</span>
            <span class="footer-value">${modelInfo.rateLimit}</span>
          </div>
          <div class="footer-row">
            <span class="footer-label">Latency:</span>
            <span class="footer-value">${modelInfo.latency}</span>
          </div>
        </div>
      </div>
    `;
  },

  setDefaultModel() {
    // Filter models based on feature flag to find the first available default model
    const availableModels = Object.entries(MODEL_INFO).filter(([modelKey, modelInfo]) => {
      // If HIDE_DEPRECATED_MODELS is true and model is deprecated, hide it
      if (window.FEATURE_FLAGS?.HIDE_DEPRECATED_MODELS && modelInfo.deprecated) {
        return false;
      }
      return true;
    });

    const defaultModel = availableModels.find(([key, modelInfo]) => modelInfo.default);
    if (defaultModel) {
      const [defaultModelKey] = defaultModel;
      const defaultRadio = document.querySelector(
        `input[name="ai-model"][value="${defaultModelKey}"]`,
      );
      if (defaultRadio) {
        defaultRadio.checked = true;
        // Update visual selection state
        document.querySelectorAll('.model-options .radio-option').forEach((option) => {
          option.classList.remove('selected');
        });
        const selectedOption = defaultRadio.closest('.radio-option');
        if (selectedOption) {
          selectedOption.classList.add('selected');
        }
      }
    }
  },

  // Method to refresh model options when feature flags change
  refreshModelOptions() {
    this.generateModelOptions();
  },
};

// Initialize model popover manager
document.addEventListener('DOMContentLoaded', () => {
  // Wait for feature flags to be available, with a fallback
  const initModelPopover = () => {
    // If feature flags are not available yet, wait a bit and try again
    if (typeof window.FEATURE_FLAGS === 'undefined') {
      setTimeout(initModelPopover, 100);
      return;
    }
    ModelPopoverManager.init();
  };

  initModelPopover();
});

// Chat Panel Draggable Functionality
const ChatPanelDragger = {
  isDragging: false,
  startX: 0,
  startWidth: 0,
  minWidth: 375, // Updated to 375px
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
    return Math.max(0, 50 - used); // 50 requests per day limit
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
    // Filter models based on feature flag to find the first available default model
    const availableModels = Object.entries(MODEL_INFO).filter(([modelKey, modelInfo]) => {
      // If HIDE_DEPRECATED_MODELS is true and model is deprecated, hide it
      if (window.FEATURE_FLAGS?.HIDE_DEPRECATED_MODELS && modelInfo.deprecated) {
        return false;
      }
      return true;
    });

    const defaultModel = availableModels.find(([key, modelInfo]) => modelInfo.default);
    let selectedModel = defaultModel ? defaultModel[0] : 'gemini-2.5-flash';

    return {
      setKey: function (key, method) {
        apiKey = key; // This will be encrypted when stored
        isValid = true;
        storageMethod = method;
      },
      getKey: function () {
        return apiKey; // This will be decrypted when retrieved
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

  // Save API key based on selected method (encrypted)
  saveApiKey: async function (key, method) {
    const selectedRadio = document.querySelector('input[name="storage-method"]:checked');
    const selectedValue = method || (selectedRadio ? selectedRadio.value : 'sessionStorage');

    try {
      let encryptedKey = key;

      // Encrypt the API key if encryption service is available
      if (window.EncryptionService && window.EncryptionService.isAvailable()) {
        encryptedKey = await window.EncryptionService.encryptApiKey(key);
      }

      if (selectedValue === 'sessionStorage') {
        sessionStorage.setItem('gemini_api_key', encryptedKey);
        sessionStorage.setItem('gemini_api_key_valid', 'true');
        sessionStorage.setItem('gemini_api_key_method', 'sessionStorage');
        sessionStorage.setItem('gemini_api_key_timestamp', new Date().toISOString());
        this.memoryStorage.setKey(null, 'sessionStorage'); // clear memory
      } else {
        // Memory-only storage: only save method in sessionStorage, key in memory
        sessionStorage.removeItem('gemini_api_key');
        sessionStorage.removeItem('gemini_api_key_valid');
        sessionStorage.setItem('gemini_api_key_method', 'memory');
        sessionStorage.removeItem('gemini_api_key_timestamp');
        this.memoryStorage.setKey(encryptedKey, 'memory');
      }
    } catch (error) {
      console.error('Failed to encrypt API key for storage:', error);
      // Fallback to clear text storage
      if (selectedValue === 'sessionStorage') {
        sessionStorage.setItem('gemini_api_key', key);
        sessionStorage.setItem('gemini_api_key_valid', 'true');
        sessionStorage.setItem('gemini_api_key_method', 'sessionStorage');
        sessionStorage.setItem('gemini_api_key_timestamp', new Date().toISOString());
        this.memoryStorage.setKey(null, 'sessionStorage');
      } else {
        sessionStorage.removeItem('gemini_api_key');
        sessionStorage.removeItem('gemini_api_key_valid');
        sessionStorage.setItem('gemini_api_key_method', 'memory');
        sessionStorage.removeItem('gemini_api_key_timestamp');
        this.memoryStorage.setKey(key, 'memory');
      }
    }
  },

  // Get API key from appropriate storage (decrypted)
  getApiKey: async function () {
    const method = this.getStorageMethod();
    let encryptedKey = null;

    if (method === 'sessionStorage') {
      encryptedKey = sessionStorage.getItem('gemini_api_key');
    } else {
      encryptedKey = this.memoryStorage.getKey();
    }

    if (!encryptedKey) {
      return null;
    }

    try {
      // Try to decrypt the API key if encryption service is available
      if (window.EncryptionService && window.EncryptionService.isAvailable()) {
        const decryptedKey = await window.EncryptionService.decryptApiKey(encryptedKey);
        return decryptedKey;
      } else {
        return encryptedKey;
      }
    } catch (error) {
      console.error('Failed to decrypt API key from storage:', error);
      // Return the encrypted key as-is (might be clear text from before encryption was implemented)
      return encryptedKey;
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
    const memoryModel = this.memoryStorage.getModel();
    if (memoryModel) {
      return memoryModel;
    }
    // Filter models based on feature flag to find the first available default model
    const availableModels = Object.entries(MODEL_INFO).filter(([modelKey, modelInfo]) => {
      // If HIDE_DEPRECATED_MODELS is true and model is deprecated, hide it
      if (window.FEATURE_FLAGS?.HIDE_DEPRECATED_MODELS && modelInfo.deprecated) {
        return false;
      }
      return true;
    });

    const defaultModel = availableModels.find(([key, modelInfo]) => modelInfo.default);
    return defaultModel ? defaultModel[0] : 'gemini-2.5-flash';
  },
};

// Global cache for development mode status and data
let developmentModeCache = null;
let developmentDataCache = null;
let isDevModeGlobal = null;
let devModeDataGlobal = null;

// Development mode detection with caching
async function isDevelopmentMode() {
  // Only used on page load now
  let backendIsDev = null;
  try {
    const response = await fetch('/api/chat/development-key');
    if (response.ok) {
      const data = await response.json();
      if (data.hasOwnProperty('isDev')) {
        backendIsDev = data.isDev;
      }
    }
  } catch (err) {
    // If fetch fails, continue with normal logic
  }
  const clientIsDev =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const finalIsDev = backendIsDev !== null ? backendIsDev : clientIsDev;
  return finalIsDev;
}

// On page load, fetch dev mode status and cache globally
window.addEventListener('DOMContentLoaded', async () => {
  isDevModeGlobal = await isDevelopmentMode();
  devModeDataGlobal = developmentDataCache;
  // ...rest of your init code (if any)...
});

// Get cached development data
function getDevelopmentData() {
  return developmentDataCache;
}

// Initialize development mode
async function initializeDevelopmentMode() {
  const isDev = window.isDevModeGlobal;
  if (isDev) {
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
async function openSettings() {
  const messagesArea = document.getElementById('chat-messages');
  const settingsPanel = document.getElementById('chat-settings-panel');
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

  // Refresh model options in case feature flags were updated
  if (typeof ModelPopoverManager !== 'undefined') {
    ModelPopoverManager.refreshModelOptions();
  }

  // Also refresh the model usage badge
  updateModelUsageBadge();

  // Model selection is handled by loadCurrentSettings()

  // === DEV MODE UI LOGIC (EXCLUSIVE, EARLY RETURN) ===
  const isDevMode = window.isDevModeGlobal;
  const data = window.devModeDataGlobal;
  if (isDevMode) {
    clearDevApiKeys();
    const apiKeyInput = document.getElementById('api-key-input');
    const keyStatus = document.getElementById('key-status');
    const storageSection = document.getElementById('storage-method-section');
    if (apiKeyInput) {
      if (data && data.masked_key) {
        // Dev key present: mask and disable input, hide storage/eye/clear/copy
        apiKeyInput.value = data.masked_key;
        apiKeyInput.placeholder = '';
        apiKeyInput.type = 'text';
        apiKeyInput.classList.add('dev-masked');
        apiKeyInput.disabled = true;
        if (keyStatus) showKeyStatus('success', 'Development API key is configured and valid');
        if (storageSection) storageSection.style.display = 'none';
        const toggleBtn = document.getElementById('toggle-api-key');
        if (toggleBtn) toggleBtn.style.display = 'none';
        const clearApiKeyBtn = document.getElementById('clear-api-key-btn');
        const copyApiKeyBtn = document.getElementById('copy-api-key-btn');
        if (clearApiKeyBtn) clearApiKeyBtn.style.display = 'none';
        if (copyApiKeyBtn) copyApiKeyBtn.style.display = 'none';
        return;
      } else {
        // No dev key: enable and unmask input, show storage/eye/clear/copy
        apiKeyInput.value = '';
        apiKeyInput.placeholder = 'Enter your API key';
        apiKeyInput.type = 'password';
        apiKeyInput.classList.remove('dev-masked');
        apiKeyInput.disabled = false;
        if (keyStatus)
          showKeyStatus(
            'warning',
            'Development API key not configured. Please enter your own API key.',
          );
        if (storageSection) storageSection.style.display = '';
        const toggleBtn = document.getElementById('toggle-api-key');
        if (toggleBtn) toggleBtn.style.display = '';
        const clearApiKeyBtn = document.getElementById('clear-api-key-btn');
        const copyApiKeyBtn = document.getElementById('copy-api-key-btn');
        if (clearApiKeyBtn) clearApiKeyBtn.style.display = '';
        if (copyApiKeyBtn) copyApiKeyBtn.style.display = '';
        // Do NOT return; continue to rest of settings logic
      }
    }
  }

  // === END DEV MODE UI LOGIC ===

  // Get references to elements
  const apiKeyInput = document.getElementById('api-key-input');
  // Show settings fields
  const settingsFields = document.getElementById('settings-fields');
  if (settingsFields) {
    settingsFields.style.display = 'block';
  }

  loadCurrentSettings();
  // Set up settings panel listeners
  setupSettingsPanelListeners();
  // Update UI to show/hide clear button based on current input
  setTimeout(() => {
    updateSettingsPanelUI();
  }, 100);
  // Help section is now part of the HTML, no need to add dynamically
  // After loading settings, focus API key input if not in dev mode and input is empty, enabled, and not masked
  if (
    apiKeyInput &&
    !apiKeyInput.disabled &&
    !apiKeyInput.classList.contains('dev-masked') &&
    apiKeyInput.value.trim() === ''
  ) {
    setTimeout(() => {
      apiKeyInput.focus();
      apiKeyInput.click();
      apiKeyInput.select();
    }, 100);
  }
}

function closeSettings() {
  const messagesArea = document.getElementById('chat-messages');
  const settingsPanel = document.getElementById('chat-settings-panel');
  if (!messagesArea || !settingsPanel) return;

  messagesArea.style.display = 'block';
  settingsPanel.style.display = 'none';
}

function maskApiKey(key) {
  if (!key || key.length < 8) return '********';
  return key.slice(0, 4) + '****' + key.slice(-4);
}

async function loadCurrentSettings() {
  const currentKey = await StorageManager.getApiKey();
  const currentMethod = StorageManager.getStorageMethod();
  const currentModel = StorageManager.getModel();
  const apiKeyInput = document.getElementById('api-key-input');
  const keyStatus = document.getElementById('key-status');
  const sessionRadio = document.querySelector(
    'input[name="storage-method"][value="sessionStorage"]',
  );
  const memoryRadio = document.querySelector('input[name="storage-method"][value="memory"]');
  const storageSection = document.getElementById('storage-method-section');

  // --- FIX START ---
  // If user key is present but method is missing, default to sessionStorage
  const userKey = sessionStorage.getItem('gemini_api_key');
  let userMethod = sessionStorage.getItem('gemini_api_key_method');
  if (userKey && !userMethod) {
    sessionStorage.setItem('gemini_api_key_method', 'sessionStorage');
    userMethod = 'sessionStorage';
  }

  // If user key is present and valid, always show user key UI
  if (userKey && userKey.trim() !== '') {
    // Always reset both radios first
    sessionRadio.checked = false;
    memoryRadio.checked = false;
    document
      .querySelectorAll('.storage-options .radio-option')
      .forEach((o) => o.classList.remove('selected'));
    sessionRadio.checked = true;
    sessionRadio.closest('.radio-option').classList.add('selected');
    apiKeyInput.value = '';
    apiKeyInput.type = 'password';
    apiKeyInput.classList.remove('dev-masked');
    apiKeyInput.disabled = false;
    apiKeyInput.placeholder = 'Encrypted value, tap preview to decrypt and view';
    apiKeyInput.blur();
    if (storageSection) storageSection.style.display = '';
    const toggleBtn = document.getElementById('toggle-api-key');
    if (toggleBtn) {
      toggleBtn.style.display = 'flex';
      toggleBtn.disabled = false;
      toggleBtn.style.opacity = '1';
    }
    if (keyStatus) {
      clearKeyStatus();
    }
    setModelSelection(currentModel);
    updateStorageOptionsUI('none');
    return;
  }
  // --- FIX END ---

  // Only handle sessionStorage and memory (no dev mode logic here)
  const storedMethod = sessionStorage.getItem('gemini_api_key_method');
  sessionRadio.checked = false;
  memoryRadio.checked = false;
  document
    .querySelectorAll('.storage-options .radio-option')
    .forEach((o) => o.classList.remove('selected'));
  if (storedMethod === 'sessionStorage') {
    sessionRadio.checked = true;
    sessionRadio.closest('.radio-option').classList.add('selected');
  } else if (storedMethod === 'memory') {
    memoryRadio.checked = true;
    memoryRadio.closest('.radio-option').classList.add('selected');
  } else {
    sessionRadio.checked = true;
    sessionRadio.closest('.radio-option').classList.add('selected');
    sessionStorage.setItem('gemini_api_key_method', 'sessionStorage');
  }
  apiKeyInput.value = currentKey || '';
  apiKeyInput.type = 'password';
  apiKeyInput.classList.remove('dev-masked');
  apiKeyInput.disabled = false;
  apiKeyInput.placeholder = 'Enter your API key';
  if (storageSection) storageSection.style.display = '';
  const toggleBtn = document.getElementById('toggle-api-key');
  if (toggleBtn) {
    toggleBtn.style.display = 'flex';
    toggleBtn.disabled = false;
    toggleBtn.style.opacity = '1';
  }
  updateStorageOptionsUI('none');
  if (keyStatus) {
    clearKeyStatus();
  }
  setModelSelection(currentModel);
}

async function validateAndSaveKey() {
  const apiKeyInput = document.getElementById('api-key-input');
  const key = apiKeyInput.value.trim();

  if (!key) {
    showKeyStatus('error', 'Please enter an API key');
    return;
  }

  // Show loading status
  showKeyStatus('loading', 'Validating API key...');

  try {
    // Validate the key with the backend
    const response = await fetch('/api/chat/validate-key', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        api_key: key,
        model: getCurrentModel(),
      }),
    });

    const result = await response.json();

    if (result.valid) {
      // Save the key using the selected storage method
      const storageMethod = getSelectedStorageMethod();
      await StorageManager.saveApiKey(key, storageMethod);

      showKeyStatus('success', 'API key saved successfully!');
      updateKeyStatus();
      enableChat(); // Enable chat input and send button immediately after saving a valid key
      updateSettingsPanelUI(); // Ensure all UI elements are updated
    } else {
      showKeyStatus('error', result.message || 'Invalid API key');
    }
  } catch (error) {
    console.error('Failed to validate API key:', error);
    showKeyStatus('error', 'Failed to validate API key. Please try again.');
  }
}

// Update showKeyStatus to support dismissible notification
function showKeyStatus(type, message) {
  const statusDiv = document.getElementById('key-status');
  statusDiv.style.display = '';
  statusDiv.className = `key-status ${type}`;
  statusDiv.textContent = message;
  // Animate in
  statusDiv.style.opacity = '0';
  statusDiv.style.transform = 'translateY(-10px)';
  requestAnimationFrame(() => {
    statusDiv.style.transition = 'opacity 0.3s ease-out, transform 0.3s ease-out';
    statusDiv.style.opacity = '1';
    statusDiv.style.transform = 'translateY(0)';
  });
  // Always auto-dismiss success and warning notifications after 3 seconds
  if (type === 'success' || type === 'warning') {
    setTimeout(() => {
      if (statusDiv.textContent === message) {
        statusDiv.style.transition = 'opacity 0.3s ease-out, transform 0.3s ease-out';
        statusDiv.style.opacity = '0';
        statusDiv.style.transform = 'translateY(-10px)';
        setTimeout(() => {
          statusDiv.textContent = '';
          statusDiv.className = 'key-status';
          statusDiv.style.display = 'none';
          statusDiv.style.transition = '';
          statusDiv.style.opacity = '';
          statusDiv.style.transform = '';
        }, 400);
      }
    }, 3000);
  }
}

// Helper function to clear notifications
function clearKeyStatus() {
  const statusDiv = document.getElementById('key-status');
  if (statusDiv && statusDiv.style.display !== 'none') {
    // Gentle fade-out animation (same as entrance but reverse)
    statusDiv.style.transition = 'opacity 0.3s ease-out, transform 0.3s ease-out';
    statusDiv.style.opacity = '0';
    statusDiv.style.transform = 'translateY(-10px)';

    // Animate content below to slide up very gently (minimal movement)
    const contentBelow = statusDiv.nextElementSibling;
    if (contentBelow) {
      contentBelow.style.transition = 'transform 0.4s cubic-bezier(0.4, 0.0, 0.2, 1)';
      contentBelow.style.transform = 'translateY(-3px)'; // Very minimal movement
    }

    // Hide element and reset content position after animation completes
    setTimeout(() => {
      statusDiv.textContent = '';
      statusDiv.className = 'key-status';
      statusDiv.style.display = 'none';
      statusDiv.style.transition = '';
      statusDiv.style.opacity = '';
      statusDiv.style.transform = '';

      // Reset content position
      if (contentBelow) {
        contentBelow.style.transition = '';
        contentBelow.style.transform = '';
      }
    }, 400); // Increased to match content animation duration
  }
}

async function updateKeyStatus() {
  const isDev = window.isDevModeGlobal;
  if (isDev) {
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
  // Do not show a status message when cleared
}

// Helper function to set model selection with visual state
function setModelSelection(modelValue) {
  // Update radio buttons
  const modelRadio = document.querySelector(`input[name="ai-model"][value="${modelValue}"]`);
  if (modelRadio) {
    modelRadio.checked = true;
    // Update visual selection state
    document.querySelectorAll('.model-options .radio-option').forEach((option) => {
      option.classList.remove('selected');
    });
    const selectedOption = modelRadio.closest('.radio-option');
    if (selectedOption) {
      selectedOption.classList.add('selected');
    }
  }
  // Update model dropdown if present
  const modelDropdown = document.getElementById('model-dropdown');
  if (modelDropdown && modelDropdown.value !== modelValue) {
    modelDropdown.value = modelValue;
  }
  // Update model description if present
  const modelInfo = MODEL_INFO[modelValue];
  const modelDescription = document.querySelector('.model-description');
  if (modelDescription && modelInfo) {
    modelDescription.textContent = modelInfo.description;
  }
}

// Model selection change handler (radio buttons)
document.addEventListener('change', function (e) {
  if (e.target.name === 'ai-model') {
    const selectedModel = e.target.value;
    StorageManager.setModel(selectedModel);
    setModelSelection(selectedModel); // Ensure dropdown is updated
  }
});

// Model selection click handler for labels
document.addEventListener('click', function (e) {
  if (e.target.closest('.radio-option') && e.target.closest('.model-options')) {
    const radioOption = e.target.closest('.radio-option');
    const modelValue = radioOption.getAttribute('data-model');
    const radioInput = radioOption.querySelector('input[type="radio"]');

    if (radioInput && modelValue) {
      // Update the radio input
      radioInput.checked = true;

      // Update UI selection
      document.querySelectorAll('.model-options .radio-option').forEach((option) => {
        option.classList.remove('selected');
      });
      radioOption.classList.add('selected');

      // Save the model selection
      StorageManager.setModel(modelValue);
      setModelSelection(modelValue); // Ensure dropdown is updated
    }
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

// === Chat Retry & Model Fallback Manager ===
const ChatRetryManager = (() => {
  let lastUserMessage = null;
  let lastErrorType = null;
  let lastSendOptions = null;
  let retryingModels = false;
  let abortController = null;
  let originalModel = null;
  let tryingModels = false;
  // Filter models based on feature flag
  const AVAILABLE_MODELS = Object.entries(MODEL_INFO)
    .filter(([modelKey, modelInfo]) => {
      // If HIDE_DEPRECATED_MODELS is true and model is deprecated, hide it
      if (window.FEATURE_FLAGS?.HIDE_DEPRECATED_MODELS && modelInfo.deprecated) {
        return false;
      }
      return true;
    })
    .map(([modelKey]) => modelKey);

  function trackUserMessage(message, options) {
    lastUserMessage = message;
    lastSendOptions = { ...options };
    lastErrorType = null;
    retryingModels = false;
    abortController = null;
    originalModel = StorageManager.getModel();
    tryingModels = false;
  }

  function setErrorType(errorType) {
    lastErrorType = errorType;
  }

  function showRetryButton(messageTextElem, opts = {}) {
    const retryBtn = document.createElement('button');
    retryBtn.className = 'retry-btn';
    retryBtn.title = 'Retry';
    retryBtn.style.border = 'none';
    retryBtn.style.background = 'none';
    retryBtn.style.padding = '0 4px';
    retryBtn.style.marginLeft = '6px';
    retryBtn.style.verticalAlign = 'middle';
    retryBtn.innerHTML = opts.iconOnly
      ? '<i class="fas fa-sync-alt" style="font-size: 14px;"></i>'
      : '<i class="fas fa-sync-alt" style="font-size: 14px;"></i> Retry';
    retryBtn.onclick = () => ChatRetryManager.retryLastMessage();
    messageTextElem.appendChild(retryBtn);
  }

  function showTryOtherModelsButton(messageTextElem, opts = {}) {
    const tryBtn = document.createElement('button');
    tryBtn.className = 'try-models-btn';
    tryBtn.title = 'Try other models';
    tryBtn.style.border = 'none';
    tryBtn.style.background = 'none';
    tryBtn.style.padding = '0 4px';
    tryBtn.style.marginLeft = '6px';
    tryBtn.style.color = '#007bff';
    tryBtn.style.fontSize = '12px';
    tryBtn.style.verticalAlign = 'middle';
    tryBtn.innerHTML = opts.withIcon
      ? '<i class="fas fa-robot" style="font-size: 13px; margin-right: 3px;"></i>Try other models'
      : 'Try other models';
    tryBtn.onclick = () => ChatRetryManager.tryOtherModels();
    messageTextElem.appendChild(tryBtn);
  }

  function showCancelButton() {
    let loadingDiv = document.getElementById('loading-message');
    if (!loadingDiv) return;
    let cancelBtn = document.createElement('button');
    cancelBtn.className = 'cancel-btn';
    cancelBtn.title = 'Cancel';
    cancelBtn.style.border = 'none';
    cancelBtn.style.background = 'none';
    cancelBtn.style.padding = '0 4px';
    cancelBtn.style.marginLeft = '6px';
    cancelBtn.innerHTML = '<i class="fas fa-times" style="font-size: 14px; color: #dc3545;"></i>';
    cancelBtn.onclick = () => ChatRetryManager.cancelRequest();
    // Place next to spinner
    let spinner = loadingDiv.querySelector('.fa-spinner');
    if (spinner) spinner.parentElement.appendChild(cancelBtn);
    else loadingDiv.appendChild(cancelBtn);
  }

  function setAbortController(controller) {
    abortController = controller;
  }

  function cancelRequest() {
    if (abortController) abortController.abort();
    hideLoadingIndicator();
    tryingModels = false;
    retryingModels = false;
    // Revert model selection UI if we were trying models
    if (originalModel) {
      StorageManager.setModel(originalModel);
      updateModelUsageBadge();
      updateSettingsPanelUI();
    }
    addMessage('Request canceled.', 'error');
  }

  function retryLastMessage() {
    if (!lastUserMessage) return;
    if (retryingModels) return;
    retryingModels = false;
    // Remove last error message (for cleaner UI)
    const messagesContainer = document.getElementById('chat-messages');
    if (
      messagesContainer.lastChild &&
      messagesContainer.lastChild.classList.contains('error-message')
    ) {
      messagesContainer.removeChild(messagesContainer.lastChild);
    }
    sendMessage({ message: lastUserMessage, silent: true });
    setTimeout(() => {
      if (lastErrorType) {
        addMessage('Still having trouble? ', 'error', { showTryOtherModels: true });
      }
    }, 1000);
  }

  async function tryOtherModels() {
    if (!lastUserMessage) return;
    tryingModels = true;
    let errorType = lastErrorType;
    for (const model of AVAILABLE_MODELS) {
      if (model === originalModel) continue;
      // Remove last error message (for cleaner UI)
      const messagesContainer = document.getElementById('chat-messages');
      if (
        messagesContainer.lastChild &&
        messagesContainer.lastChild.classList.contains('error-message')
      ) {
        messagesContainer.removeChild(messagesContainer.lastChild);
      }
      // Update model selection UI
      StorageManager.setModel(model);
      updateModelUsageBadge();
      updateSettingsPanelUI();
      await sendMessage({ message: lastUserMessage, model, silent: true, tryingModel: true });
      // If error type changed or cleared, or if rate limited, stop
      if (!lastErrorType || lastErrorType !== errorType || isRateLimitError(lastErrorType)) {
        tryingModels = false;
        return;
      }
    }
    // If all models failed
    addMessage('All models are currently unavailable. Please try again later.', 'error');
    // Revert model selection UI
    StorageManager.setModel(originalModel);
    updateModelUsageBadge();
    updateSettingsPanelUI();
    tryingModels = false;
  }

  function isRateLimitError(errorMsg) {
    if (!errorMsg) return false;
    const msg = errorMsg.toLowerCase();
    return msg.includes('rate limit') || msg.includes('quota') || msg.includes('429');
  }

  function onModelSuccess(model) {
    // Set model as selected in UI
    StorageManager.setModel(model);
    updateModelUsageBadge();
    updateSettingsPanelUI();
    originalModel = model;
    tryingModels = false;
    retryingModels = false;
  }

  return {
    trackUserMessage,
    setErrorType,
    showRetryButton,
    showTryOtherModelsButton,
    showCancelButton,
    setAbortController,
    cancelRequest,
    retryLastMessage,
    tryOtherModels,
    onModelSuccess,
    isRateLimitError,
  };
})();

// File Attachment Functionality
let attachedFile = null;

// Re-add createMessage for use in addMessage
function createMessage(content, type, timestamp, opts = {}) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;

  const messageContent = document.createElement('div');
  messageContent.className = 'message-content';

  const messageText = document.createElement('div');
  messageText.className = 'message-text';
  messageText.textContent = content;

  // Add error styling and retry/try-other-models/delete buttons for error messages
  if (type === 'error') {
    messageDiv.classList.add('error-message');
    messageText.innerHTML = `<i class=\"fas fa-exclamation-triangle\" style=\"color: #dc3545; margin-right: 8px;\"></i>${content}`;
    ChatRetryManager.showRetryButton(messageText, { iconOnly: true });
    if (opts && opts.showTryOtherModels !== false) {
      ChatRetryManager.showTryOtherModelsButton(messageText, { withIcon: true });
    }
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-error-btn';
    deleteBtn.title = 'Delete this error message';
    deleteBtn.style.border = 'none';
    deleteBtn.style.background = 'none';
    deleteBtn.style.padding = '0 4px';
    deleteBtn.style.marginLeft = '6px';
    deleteBtn.style.verticalAlign = 'middle';
    deleteBtn.innerHTML = '<i class="fas fa-trash" style="font-size: 14px; color: #888;"></i>';
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      messageDiv.remove();
    };
    messageText.appendChild(deleteBtn);
  }

  // Add reuse icon for user messages
  if (type === 'user') {
    messageDiv.style.position = 'relative'; // Enable absolute positioning for icon
    const reuseBtn = document.createElement('button');
    reuseBtn.className = 'reuse-user-btn';
    reuseBtn.title = 'Reuse this message';
    reuseBtn.style.position = 'absolute';
    reuseBtn.style.top = '4px';
    reuseBtn.style.right = '8px';
    reuseBtn.style.border = 'none';
    reuseBtn.style.background = 'none';
    reuseBtn.style.padding = '0';
    reuseBtn.style.margin = '0';
    reuseBtn.style.zIndex = '2';
    reuseBtn.innerHTML =
      '<i class="fas fa-paper-plane" style="font-size: 10px; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,0.25);"></i>';
    reuseBtn.onclick = (e) => {
      e.stopPropagation();
      const chatInput = document.getElementById('chat-input');
      const sendBtn = document.getElementById('send-btn');
      if (chatInput) chatInput.value = content;
      if (sendBtn) sendBtn.focus();
    };
    messageDiv.appendChild(reuseBtn);
  }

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
function addMessage(content, type, opts) {
  const messagesContainer = document.getElementById('chat-messages');
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const messageElement = createMessage(content, type, timestamp, opts);
  messagesContainer.appendChild(messageElement);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function showLoadingIndicator() {
  const messagesContainer = document.getElementById('chat-messages');
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'message assistant';
  loadingDiv.id = 'loading-message';
  // Bubble matches normal message size, spinner/text/cancel are inline
  loadingDiv.innerHTML = `
    <div class="message-content" style="display: flex; align-items: center; min-height: 36px; padding: 6px 12px;">
      <div class="message-text" style="display: flex; align-items: center; gap: 8px; font-size: 15px;">
        <i class="fas fa-spinner fa-spin" style="font-size: 15px;"></i>
        <span>Thinking...</span>
        <button class="cancel-btn" title="Cancel" style="border: none; background: none; padding: 0 4px; margin-left: 6px; vertical-align: middle;">
          <i class="fas fa-times" style="font-size: 16px; color: #dc3545;"></i>
        </button>
      </div>
    </div>
  `;
  messagesContainer.appendChild(loadingDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  // Attach cancel handler
  const cancelBtn = loadingDiv.querySelector('.cancel-btn');
  if (cancelBtn) cancelBtn.onclick = () => ChatRetryManager.cancelRequest();
}

function hideLoadingIndicator() {
  const loadingMessage = document.getElementById('loading-message');
  if (loadingMessage) {
    loadingMessage.remove();
  }
}

async function sendMessage(options = {}) {
  // Immediately close settings and show chat thread
  const settingsPanel = document.getElementById('chat-settings-panel');
  const messagesArea = document.getElementById('chat-messages');
  if (settingsPanel && messagesArea) {
    settingsPanel.style.display = 'none';
    messagesArea.style.display = 'block';
  }
  const message = options.message || document.getElementById('chat-input').value.trim();
  if (!message) return;

  // Track last user message and options
  ChatRetryManager.trackUserMessage(message, options);

  // Add user message
  if (!options.silent) addMessage(message, 'user');

  // Clear input
  if (!options.silent) document.getElementById('chat-input').value = '';

  // Show loading indicator
  showLoadingIndicator();

  // Setup abort controller for cancellation
  const abortController = new AbortController();
  ChatRetryManager.setAbortController(abortController);

  try {
    // Prepare request data with encrypted API key if available
    let requestData = {
      message: message,
    };

    // Use model override if provided
    let model = options.model || StorageManager.getModel();
    if (model) requestData.model = model;

    // Add shared context if available and toggle is enabled
    if (options.shared_context) {
      requestData.shared_context = options.shared_context;
    } else {
      // Get context from toggle manager if not explicitly provided
      const contextData = ContextToggleManager.getContextForMessage();
      if (contextData) {
        requestData.shared_context = contextData;
      }
    }

    const apiKey = await StorageManager.getApiKey();

    if (window.EncryptionService && window.EncryptionService.isAvailable()) {
      try {
        const encryptedApiKey = await window.EncryptionService.encryptApiKey(apiKey);
        requestData.encrypted_api_key = encryptedApiKey;
      } catch (encryptionError) {
        console.error('Encryption failed, falling back to plain text:', encryptionError);
        requestData.api_key = apiKey;
      }
    } else {
      // Fallback to plain text if encryption is not available
      requestData.api_key = apiKey;
    }

    // Send to backend
    const response = await fetch('/api/chat/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestData),
      signal: abortController.signal,
    });

    const data = await response.json();

    hideLoadingIndicator();
    if (data.success) {
      addMessage(data.response, 'assistant');
      // Track usage
      model = model || StorageManager.getModel();
      UsageTracker.incrementUsage(model);
      // If we were trying models, update UI to reflect this model as selected
      if (options.tryingModel) {
        ChatRetryManager.onModelSuccess(model);
      }
    } else {
      const userFriendlyError = parseErrorMessage(data.error || 'Unknown error');
      ChatRetryManager.setErrorType(data.error || 'Unknown error');
      addMessage(userFriendlyError, 'error');

      // Show rate limit status if it's a rate limit error
      if (
        data.error &&
        (data.error.includes('rate limit') ||
          data.error.includes('quota') ||
          data.error.includes('429') ||
          data.error.includes('RESOURCE_EXHAUSTED'))
      ) {
        showRateLimitStatus(userFriendlyError, 8000);
      }
    }
  } catch (error) {
    hideLoadingIndicator();
    if (error.name === 'AbortError') {
      // Request was canceled
      return;
    }
    console.error('Send message error:', error);
    const userFriendlyError = parseErrorMessage(error.message || error.toString());
    ChatRetryManager.setErrorType(error.message || error.toString());
    addMessage(userFriendlyError, 'error');

    // Show rate limit status if it's a rate limit error
    if (
      error.message &&
      (error.message.includes('rate limit') ||
        error.message.includes('quota') ||
        error.message.includes('429') ||
        error.message.includes('RESOURCE_EXHAUSTED'))
    ) {
      showRateLimitStatus(userFriendlyError, 8000);
    }
  }
}

async function sendMessageWithFile() {
  const message = document.getElementById('chat-input').value.trim();
  const apiKey = await StorageManager.getApiKey();

  if (!message && !attachedFile) {
    return;
  }

  // Show user message
  addMessage(message, 'user');

  // Show loading indicator
  showLoadingIndicator();

  try {
    // Create form data for file upload
    const formData = new FormData();
    formData.append('message', message);

    // Add encrypted API key if available
    if (window.EncryptionService && window.EncryptionService.isAvailable()) {
      try {
        const encryptedApiKey = await window.EncryptionService.encryptApiKey(apiKey);
        formData.append('encrypted_api_key', encryptedApiKey);
      } catch (encryptionError) {
        console.error('Encryption failed, falling back to plain text:', encryptionError);
        formData.append('api_key', apiKey);
      }
    } else {
      // Fallback to plain text if encryption is not available
      formData.append('api_key', apiKey);
    }

    if (attachedFile) {
      formData.append('file', attachedFile);
    }

    // Send to backend
    const response = await fetch('/api/chat/send-with-file', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    hideLoadingIndicator();
    if (data.success) {
      addMessage(data.response, 'assistant');
      // Track usage
      const model = StorageManager.getModel();
      UsageTracker.incrementUsage(model);
    } else {
      const userFriendlyError = parseErrorMessage(data.error || 'Unknown error');
      addMessage(userFriendlyError, 'error');
    }
  } catch (error) {
    hideLoadingIndicator();
    console.error('Send message with file error:', error);
    const userFriendlyError = parseErrorMessage(error.message || error.toString());
    addMessage(userFriendlyError, 'error');
  }

  // Clear input and remove file
  document.getElementById('chat-input').value = '';
  removeFile();
}

// Retry logic
function retryLastMessage() {
  if (!lastUserMessage) return;
  // If already tried once, show try-other-models button next time
  if (retryingModels) return;
  retryingModels = false;
  // Remove last error message (for cleaner UI)
  const messagesContainer = document.getElementById('chat-messages');
  if (
    messagesContainer.lastChild &&
    messagesContainer.lastChild.classList.contains('error-message')
  ) {
    messagesContainer.removeChild(messagesContainer.lastChild);
  }
  sendMessage({ message: lastUserMessage, silent: true });
  // After retry, if it fails again, show try-other-models button
  setTimeout(() => {
    // If last error type is still set, show try-other-models button
    if (lastErrorType) {
      addMessage('Still having trouble? ', 'error', { showTryOtherModels: true });
    }
  }, 1000);
}

// Try other models logic
async function tryOtherModels() {
  if (!lastUserMessage) return;
  retryingModels = true;
  let originalModel = StorageManager.getModel();
  let errorType = lastErrorType;
  for (const model of AVAILABLE_MODELS) {
    if (model === originalModel) continue;
    // Remove last error message (for cleaner UI)
    const messagesContainer = document.getElementById('chat-messages');
    if (
      messagesContainer.lastChild &&
      messagesContainer.lastChild.classList.contains('error-message')
    ) {
      messagesContainer.removeChild(messagesContainer.lastChild);
    }
    await sendMessage({ message: lastUserMessage, model, silent: true });
    // If error type changed or cleared, stop
    if (!lastErrorType || lastErrorType !== errorType) {
      return;
    }
  }
  // If all models failed
  addMessage('All models are currently unavailable. Please try again later.', 'error');
  retryingModels = false;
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
    // Focus the input field so user can modify the message before sending
    const chatInput = document.getElementById('chat-input');
    chatInput.focus();
    chatInput.setSelectionRange(chatInput.value.length, chatInput.value.length);
  }
}

// Prompts Menu Functions
function togglePromptsMenu() {
  const promptsMenu = document.getElementById('prompts-menu');
  if (promptsMenu.classList.contains('show')) {
    promptsMenu.classList.remove('show');
  } else {
    promptsMenu.classList.add('show');
  }
}

function selectPrompt(promptText) {
  document.getElementById('chat-input').value = promptText;
  // Focus the input field so user can modify the message before sending
  const chatInput = document.getElementById('chat-input');
  chatInput.focus();
  chatInput.setSelectionRange(chatInput.value.length, chatInput.value.length);
  // Close the prompts menu
  togglePromptsMenu();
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

// Add smooth expand/collapse functionality for the arrow buttons
function expandChatToMax() {
  const chatPanel = document.getElementById('chat-panel');

  if (!chatPanel) {
    console.error('Chat panel not found');
    return;
  }

  if (window.innerWidth <= 768) {
    // Mobile behavior - no expansion needed
    return;
  }

  // Use the existing ChatPanelDragger system
  const maxWidth = ChatPanelDragger.maxWidth; // 800px
  chatPanel.style.width = maxWidth + 'px';

  // Update grid template columns like the existing system does
  if (window.innerWidth >= 768) {
    document.body.style.gridTemplateColumns = `240px 1fr ${maxWidth}px`;
  }

  // Save the width using the existing system
  ChatPanelDragger.saveWidth(maxWidth);

  // Remove any collapsed state
  chatPanel.classList.remove('collapsed');
}

function collapseChatToMin() {
  const chatPanel = document.getElementById('chat-panel');

  if (!chatPanel) {
    console.error('Chat panel not found');
    return;
  }

  if (window.innerWidth <= 768) {
    // Mobile behavior - no collapse needed
    return;
  }

  // Use 375px as the minimum width
  const minWidth = 375;
  chatPanel.style.width = minWidth + 'px';

  // Update grid template columns like the existing system does
  if (window.innerWidth >= 768) {
    document.body.style.gridTemplateColumns = `240px 1fr ${minWidth}px`;
  }

  // Save the width using the existing system
  ChatPanelDragger.saveWidth(minWidth);

  // Remove any collapsed state
  chatPanel.classList.remove('collapsed');
}

// Setup event listeners for expand/collapse buttons
function setupChatExpandCollapseListeners() {
  const expandBtn = document.getElementById('expand-chat-btn');
  const collapseBtn = document.getElementById('collapse-chat-btn');

  if (expandBtn) {
    expandBtn.addEventListener('click', expandChatToMax);
  }

  if (collapseBtn) {
    collapseBtn.addEventListener('click', collapseChatToMin);
  }
}

// Reset chat panel to default width
function resetChatWidth() {
  const chatPanel = document.getElementById('chat-panel');

  if (!chatPanel) {
    console.error('Chat panel not found');
    return;
  }

  if (window.innerWidth <= 768) {
    return;
  }

  // Reset to default width (500px - middle between min and max)
  const defaultWidth = 500;
  chatPanel.style.width = defaultWidth + 'px';

  // Update grid template columns like the existing system does
  if (window.innerWidth >= 768) {
    document.body.style.gridTemplateColumns = `240px 1fr ${defaultWidth}px`;
  }

  // Save the width using the existing system
  ChatPanelDragger.saveWidth(defaultWidth);

  // Remove any collapsed state
  chatPanel.classList.remove('collapsed');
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
  const sessionRadio = document.querySelector(
    'input[name="storage-method"][value="sessionStorage"]',
  );
  const memoryRadio = document.querySelector('input[name="storage-method"][value="memory"]');
  const apiKeyInput = document.getElementById('api-key-input');
  const validateBtn = document.getElementById('validate-key-btn');
  const clearBtn = document.getElementById('clear-key-btn');
  const storageSection = document.getElementById('storage-method-section');

  // Hide the entire storage method section if in dev mode
  if (apiKeyInput && apiKeyInput.classList.contains('dev-masked')) {
    if (storageSection) storageSection.style.display = 'none';
    if (sessionRadio) sessionRadio.closest('.radio-option').style.display = 'none';
    if (memoryRadio) memoryRadio.closest('.radio-option').style.display = 'none';
    if (validateBtn) validateBtn.style.display = 'none';
    if (clearBtn) clearBtn.style.display = 'none';
    return;
  } else {
    if (storageSection) storageSection.style.display = '';
    if (sessionRadio) sessionRadio.closest('.radio-option').style.display = '';
    if (memoryRadio) memoryRadio.closest('.radio-option').style.display = '';
    if (validateBtn) validateBtn.style.display = '';
    if (clearBtn) clearBtn.style.display = '';
  }
}

// Enhance storage method switching and API key auto-save
function setupStorageMethodListeners() {
  // Only set up listeners for sessionStorage and memory
  const sessionRadio = document.querySelector(
    'input[name="storage-method"][value="sessionStorage"]',
  );
  const memoryRadio = document.querySelector('input[name="storage-method"][value="memory"]');
  const apiKeyInput = document.getElementById('api-key-input');
  const validateBtn = document.getElementById('validate-key-btn');
  const clearBtn = document.getElementById('clear-key-btn');
  const toggleBtn = document.getElementById('toggle-api-key');
  // const devModeInfo = document.getElementById('dev-mode-info'); // REMOVE
  const keyStatus = document.getElementById('key-status');

  async function getCurrentApiKey() {
    // Use the StorageManager's getApiKey which handles decryption
    return (await StorageManager.getApiKey()) || '';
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
    if (keyStatus) clearKeyStatus();
  }

  // Inline validation and auto-save
  apiKeyInput.addEventListener('input', async function () {
    if (apiKeyInput.classList.contains('dev-masked')) return; // Never save in dev mode
    const apiKey = apiKeyInput.value.trim();
    const storageMethod = document.querySelector('input[name="storage-method"]:checked').value;
    const selectedModel = document.querySelector('input[name="ai-model"]:checked').value;
    if (!apiKey) {
      if (keyStatus) {
        clearKeyStatus();
      }
      return;
    }
    if (!apiKey.startsWith('AIza') || apiKey.length < 20) {
      if (keyStatus) {
        showKeyStatus(
          'error',
          'Invalid API key. Must start with "AIza" and be at least 20 characters.',
        );
      }
      return;
    }
    // Valid key: save and always update storage method
    await StorageManager.saveApiKey(apiKey, storageMethod);
    StorageManager.setModel(selectedModel);
    if (keyStatus) {
      showKeyStatus('success', `API key saved using ${storageMethod} storage`);
    }
    enableChat(); // Enable chat input and send button immediately after saving a valid key
    // REMOVE devModeInfo logic
    // enableChat();
  });

  // Add click handlers for storage method radio buttons
  document.querySelectorAll('.storage-options .radio-option').forEach((option) => {
    option.addEventListener('click', async function (e) {
      if (e.target.tagName === 'INPUT') return; // Prevent double handling if clicking the radio directly

      const storage = this.getAttribute('data-storage');
      const wasSession = sessionRadio.checked;
      const wasMemory = memoryRadio.checked;

      // Always update the storage method in sessionStorage when clicked
      sessionStorage.setItem('gemini_api_key_method', storage);

      // Update UI selection
      document
        .querySelectorAll('.storage-options .radio-option')
        .forEach((o) => o.classList.remove('selected'));
      this.classList.add('selected');
      const radio = this.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;

      // Handle key migration between storage methods
      const currentKey = apiKeyInput.value.trim();
      if (currentKey && currentKey.startsWith('AIza')) {
        // Use StorageManager to properly handle encrypted storage
        await StorageManager.saveApiKey(currentKey, storage);

        if (keyStatus) {
          showKeyStatus('success', `API key saved using ${storage} storage`);
        }
      } else {
        // No API key provided, focus on the input field
        if (apiKeyInput && !apiKeyInput.classList.contains('dev-masked')) {
          // Use setTimeout to ensure the UI has updated
          setTimeout(() => {
            if (
              apiKeyInput &&
              !apiKeyInput.disabled &&
              !apiKeyInput.classList.contains('dev-masked')
            ) {
              // Try multiple focus methods for better compatibility
              apiKeyInput.focus();
              apiKeyInput.click(); // Sometimes needed for some browsers
              apiKeyInput.select(); // Select any existing text
            } else {
              // Could not focus API key input
            }
          }, 100);
        }
      }
    });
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

  // Filter models based on feature flag (same logic as in generateModelOptions)
  const modelsToShow = Object.entries(MODEL_INFO).filter(([modelKey, modelInfo]) => {
    // If HIDE_DEPRECATED_MODELS is true and model is deprecated, hide it
    if (window.FEATURE_FLAGS?.HIDE_DEPRECATED_MODELS && modelInfo.deprecated) {
      console.log('Hiding deprecated model from dropdown:', modelKey);
      return false;
    }
    return true;
  });

  console.log(
    'Dropdown models to show:',
    modelsToShow.length,
    'out of',
    Object.keys(MODEL_INFO).length,
  );

  modelsToShow.forEach(([modelKey, info]) => {
    const selected = modelKey === model ? 'selected' : '';
    optionsHtml += `<option value="${modelKey}" ${selected} title="${info.description}">${info.name}</option>`;
  });

  badge.innerHTML = `
    <div class="model-dropdown-container">
      <select id="model-dropdown" class="model-dropdown" title="${modelInfo.description}">
        ${optionsHtml}
      </select>
    </div>
    <div class="model-description">${modelInfo.description}</div>
  `;
  badge.style.display = 'flex';

  // Add event listener for model change
  const dropdown = badge.querySelector('#model-dropdown');
  if (dropdown) {
    dropdown.addEventListener('change', function () {
      const selectedModel = this.value;
      StorageManager.setModel(selectedModel);
      setModelSelection(selectedModel); // Update radio buttons in AI Settings panel
      updateModelUsageBadge(); // Refresh the dropdown
    });
  }
}

// === Rate Limit Status Indicator ===
function showRateLimitStatus(message, duration = 5000) {
  // Remove existing rate limit indicator
  const existingIndicator = document.getElementById('rate-limit-indicator');
  if (existingIndicator) {
    existingIndicator.remove();
  }

  // Create rate limit indicator
  const indicator = document.createElement('div');
  indicator.id = 'rate-limit-indicator';
  indicator.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #fff3cd;
    color: #856404;
    border: 1px solid #ffeaa7;
    border-radius: 8px;
    padding: 12px 16px;
    font-size: 14px;
    z-index: 10000;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    max-width: 300px;
    word-wrap: break-word;
  `;

  // Add dark mode support
  if (
    document.documentElement.getAttribute('data-bs-theme') === 'dark' ||
    document.documentElement.classList.contains('theme-dark')
  ) {
    indicator.style.background = '#2d3748';
    indicator.style.color = '#e2e8f0';
    indicator.style.borderColor = '#4a5568';
  }

  indicator.innerHTML = `
    <div style="display: flex; align-items: center; gap: 8px;">
      <i class="fas fa-clock" style="color: #f39c12;"></i>
      <span>${message}</span>
      <button onclick="this.parentElement.parentElement.remove()" 
              style="background: none; border: none; color: inherit; cursor: pointer; margin-left: 8px;">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `;

  document.body.appendChild(indicator);

  // Auto-remove after duration
  setTimeout(() => {
    if (indicator.parentElement) {
      indicator.remove();
    }
  }, duration);
}

// === Settings Panel UI Logic ===
// Group: Settings UI helpers
function updateSettingsPanelUI() {
  const apiKeyInput = document.getElementById('api-key-input');
  const validateBtn = document.getElementById('validate-key-btn');
  const clearBtn = document.getElementById('clear-key-btn');
  const clearApiKeyBtn = document.getElementById('clear-api-key-btn');
  const copyApiKeyBtn = document.getElementById('copy-api-key-btn');
  // const devModeInfo = document.getElementById('dev-mode-info'); // REMOVE
  const settingsFields = document.getElementById('settings-fields');
  const usageInfo = document.getElementById('usage-info');
  const storageSection = document.getElementById('storage-method-section');

  // Handle development mode vs normal mode
  if (apiKeyInput && apiKeyInput.classList.contains('dev-masked')) {
    if (storageSection) storageSection.style.display = 'none';
    // REMOVE devModeInfo logic
    if (apiKeyInput) {
      apiKeyInput.disabled = true;
      apiKeyInput.type = 'text';
    }
    if (validateBtn) validateBtn.style.display = 'none';
    if (clearBtn) clearBtn.style.display = 'none';
    if (clearApiKeyBtn) {
      clearApiKeyBtn.style.display = 'none';
    }
  } else {
    if (storageSection) storageSection.style.display = '';
    // REMOVE devModeInfo logic
    if (settingsFields) settingsFields.style.opacity = '1';
    if (apiKeyInput) {
      apiKeyInput.disabled = false;
      apiKeyInput.type = 'password';
      apiKeyInput.classList.remove('dev-masked');
    }
    if (validateBtn) validateBtn.style.display = '';
    if (clearBtn) clearBtn.style.display = '';
    // Show clear (X) and copy buttons if a key exists in storage, even if input is empty
    let hasValidKey = false;
    const storageMethod = document.querySelector('input[name="storage-method"]:checked');
    if (storageMethod && storageMethod.value === 'sessionStorage') {
      hasValidKey =
        sessionStorage.getItem('gemini_api_key') &&
        sessionStorage.getItem('gemini_api_key').trim() !== '';
    } else {
      hasValidKey =
        StorageManager.memoryStorage.getKey() &&
        StorageManager.memoryStorage.getKey().trim() !== '';
    }
    if (clearApiKeyBtn) {
      clearApiKeyBtn.style.display = hasValidKey ? '' : 'none';
    }
    if (copyApiKeyBtn) {
      copyApiKeyBtn.style.display = hasValidKey ? 'flex' : 'none';
    }
  }
  if (usageInfo) usageInfo.style.display = '';
}
// === Settings event listeners ===
function setupSettingsPanelListeners() {
  const apiKeyInput = document.getElementById('api-key-input');
  const clearApiKeyBtn = document.getElementById('clear-api-key-btn');

  // Toggle clear (X) button on input
  if (apiKeyInput && clearApiKeyBtn) {
    // Listen for multiple events to catch all input changes
    apiKeyInput.addEventListener('input', function () {
      updateSettingsPanelUI(); // Call the main UI update function
    });

    apiKeyInput.addEventListener('paste', function () {
      // Use setTimeout to ensure the value is updated
      setTimeout(() => {
        updateSettingsPanelUI();
        // Auto-mask after 3 seconds
        const inputRef = this;
        setTimeout(() => {
          inputRef.type = 'password';
          inputRef.value = '';
          inputRef.placeholder = 'Encrypted value, tap preview to decrypt and view';
          inputRef.blur();
        }, 3000);
      }, 0);
    });

    apiKeyInput.addEventListener('change', function () {
      updateSettingsPanelUI();
    });

    clearApiKeyBtn.addEventListener('click', function () {
      // Clear from input
      apiKeyInput.value = '';

      // Clear from appropriate storage based on current method
      const storageMethod = document.querySelector('input[name="storage-method"]:checked');
      if (storageMethod) {
        const method = storageMethod.value;
        if (method === 'sessionStorage') {
          sessionStorage.removeItem('gemini_api_key');
          sessionStorage.removeItem('gemini_api_key_valid');
          sessionStorage.removeItem('gemini_api_key_timestamp');
        } else if (method === 'memory') {
          if (StorageManager.memoryStorage.clear) {
            StorageManager.memoryStorage.clear();
          }
        }
      }

      // Clear the key status message
      clearKeyStatus();

      // Update UI
      updateSettingsPanelUI();
      apiKeyInput.focus();
    });
  }
  // Listen for storage method changes
  const storageRadios = document.querySelectorAll('input[name="storage-method"]');
  storageRadios.forEach((radio) => {
    radio.addEventListener('change', updateSettingsPanelUI);
  });
}

// API Key Copy Functionality
async function copyApiKey() {
  const copyBtn = document.getElementById('copy-api-key-btn');
  const icon = copyBtn.querySelector('i');

  // Always get the decrypted API key
  let apiKeyValue = await StorageManager.getApiKey();

  if (!apiKeyValue || !apiKeyValue.trim()) {
    return;
  }

  // Copy to clipboard
  navigator.clipboard
    .writeText(apiKeyValue)
    .then(() => {
      // Visual feedback
      const originalText = icon.className;
      icon.className = 'fas fa-check';
      copyBtn.classList.add('copied');

      // Reset after 2 seconds
      setTimeout(() => {
        icon.className = originalText;
        copyBtn.classList.remove('copied');
      }, 2000);
    })
    .catch((err) => {
      console.error('Failed to copy: ', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = apiKeyValue;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);

      // Visual feedback
      const originalText = icon.className;
      icon.className = 'fas fa-check';
      copyBtn.classList.add('copied');
      setTimeout(() => {
        icon.className = originalText;
        copyBtn.classList.remove('copied');
      }, 2000);
    });
}

// API Key Toggle Functionality
let toggleTimeout = null;

function toggleApiKeyVisibility(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  if (toggleTimeout) {
    clearTimeout(toggleTimeout);
  }
  const apiKeyInput = document.getElementById('api-key-input');
  const toggleBtn = document.getElementById('toggle-api-key');
  const icon = toggleBtn.querySelector('i');
  if (apiKeyInput.classList.contains('dev-masked')) {
    return;
  }
  const isPassword = apiKeyInput.type === 'password';
  const cursorPosition = apiKeyInput.selectionStart;
  apiKeyInput.type = isPassword ? 'text' : 'password';
  const copyBtn = document.getElementById('copy-api-key-btn');
  const clearApiKeyBtn = document.getElementById('clear-api-key-btn');
  if (isPassword) {
    icon.className = 'fas fa-eye-slash';
    toggleBtn.title = 'Hide API key';
    StorageManager.getApiKey().then((decryptedKey) => {
      apiKeyInput.value = decryptedKey || '';
      apiKeyInput.placeholder = '';
      apiKeyInput.setSelectionRange(cursorPosition, cursorPosition);
      // Show copy/clear buttons if key exists
      const hasValidKey = !!(decryptedKey && decryptedKey.trim());
      if (copyBtn) copyBtn.style.display = hasValidKey ? 'flex' : 'none';
      if (clearApiKeyBtn) clearApiKeyBtn.style.display = hasValidKey ? '' : 'none';
    });
  } else {
    icon.className = 'fas fa-eye';
    toggleBtn.title = 'Show API key';
    apiKeyInput.value = '';
    apiKeyInput.placeholder = 'Encrypted value, tap preview to decrypt and view';
    apiKeyInput.setSelectionRange(0, 0);
    apiKeyInput.blur();
    // Show copy/clear buttons if key exists in storage
    let hasValidKey = false;
    const storageMethod = document.querySelector('input[name="storage-method"]:checked');
    if (storageMethod && storageMethod.value === 'sessionStorage') {
      hasValidKey =
        sessionStorage.getItem('gemini_api_key') &&
        sessionStorage.getItem('gemini_api_key').trim() !== '';
    } else {
      hasValidKey =
        StorageManager.memoryStorage.getKey() &&
        StorageManager.memoryStorage.getKey().trim() !== '';
    }
    if (copyBtn) copyBtn.style.display = hasValidKey ? 'flex' : 'none';
    if (clearApiKeyBtn) clearApiKeyBtn.style.display = hasValidKey ? '' : 'none';
  }
  const parent = apiKeyInput.parentNode;
  const nextSibling = apiKeyInput.nextSibling;
  parent.removeChild(apiKeyInput);
  parent.insertBefore(apiKeyInput, nextSibling);
  apiKeyInput.focus();
  apiKeyInput.setSelectionRange(apiKeyInput.value.length, apiKeyInput.value.length);
  if (isPassword) {
    setTimeout(() => {
      if (apiKeyInput.type === 'text' && apiKeyInput.value.trim()) {
        apiKeyInput.style.transition = 'opacity 0.3s ease-out';
        apiKeyInput.style.opacity = '0.5';
        setTimeout(() => {
          apiKeyInput.type = 'password';
          icon.className = 'fas fa-eye';
          toggleBtn.title = 'Show API key';
          apiKeyInput.value = '';
          apiKeyInput.placeholder = 'Encrypted value, tap preview to decrypt and view';
          apiKeyInput.style.opacity = '1';
          apiKeyInput.style.transition = '';
          apiKeyInput.blur();
          // Show copy/clear buttons if key exists in storage
          let hasValidKey = false;
          const storageMethod = document.querySelector('input[name="storage-method"]:checked');
          if (storageMethod && storageMethod.value === 'sessionStorage') {
            hasValidKey =
              sessionStorage.getItem('gemini_api_key') &&
              sessionStorage.getItem('gemini_api_key').trim() !== '';
          } else {
            hasValidKey =
              StorageManager.memoryStorage.getKey() &&
              StorageManager.memoryStorage.getKey().trim() !== '';
          }
          if (copyBtn) copyBtn.style.display = hasValidKey ? 'flex' : 'none';
          if (clearApiKeyBtn) clearApiKeyBtn.style.display = hasValidKey ? '' : 'none';
        }, 300);
      }
    }, 3000);
  }
  toggleTimeout = setTimeout(() => {
    toggleTimeout = null;
  }, 100);
}

// Parse error messages and make them user-friendly
function parseErrorMessage(error) {
  // Handle API key errors
  if (
    error.includes('API key not valid') ||
    error.includes('API_KEY_INVALID') ||
    error.includes('API key issue')
  ) {
    return 'Your API key is not valid. Please check your API key in the settings and try again.';
  }

  // Handle rate limiting with detailed information
  if (
    error.includes('rate limit') ||
    error.includes('quota') ||
    error.includes('429') ||
    error.includes('RESOURCE_EXHAUSTED')
  ) {
    // Try to extract specific rate limit details
    let rateLimitMessage = 'You have reached the rate limit for API requests. ';

    // Check for specific quota information
    if (error.includes('free_tier_requests') || error.includes('FreeTier')) {
      // Check if it's a per-model quota limit
      if (error.includes('quotaValue') && error.includes('model')) {
        const quotaMatch = error.match(/"quotaValue":\s*"(\d+)"/);
        const modelMatch = error.match(/"model":\s*"([^"]+)"/);
        if (quotaMatch && modelMatch) {
          const quota = quotaMatch[1];
          const model = modelMatch[1];
          rateLimitMessage += `You've hit the daily limit for ${model} (${quota} requests per day for this model). `;
        } else {
          rateLimitMessage += "You've hit the daily limit for this specific model. ";
        }
      } else {
        rateLimitMessage += "You've hit the free tier daily limit (50 requests per day). ";
      }
    }

    // Try to extract retry delay
    const retryMatch = error.match(/"retryDelay":\s*"(\d+)s"/);
    if (retryMatch) {
      const delay = retryMatch[1];
      rateLimitMessage += `Please wait ${delay} seconds before trying again.`;
    } else {
      rateLimitMessage += 'Please wait a moment and try again.';
    }

    return rateLimitMessage;
  }

  // Handle API flakiness and retry errors
  if (error.includes('Max retries exceeded') || error.includes('API error (attempt')) {
    return 'The AI service is temporarily unavailable. Please try again in a moment.';
  }

  // Handle network errors
  if (error.includes('Failed to fetch') || error.includes('NetworkError')) {
    return 'Unable to connect to the server. Please check your internet connection and try again.';
  }

  // Handle server errors
  if (error.includes('500') || error.includes('Internal Server Error')) {
    return 'The server encountered an error. Please try again in a moment.';
  }

  // Handle timeout errors
  if (error.includes('timeout') || error.includes('408')) {
    return 'The request took too long to complete. Please try again.';
  }

  // Handle authentication errors
  if (error.includes('401') || error.includes('Unauthorized')) {
    return 'Authentication failed. Please check your API key and try again.';
  }

  // Handle forbidden errors
  if (error.includes('403') || error.includes('Forbidden')) {
    return 'Access denied. Please check your API key permissions.';
  }

  // Handle model-specific errors
  if (error.includes('model') || error.includes('Model')) {
    return 'The selected AI model is not available. Please try a different model in settings.';
  }

  // Default error message
  return 'Something went wrong. Please try again.';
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
window.togglePromptsMenu = togglePromptsMenu;
window.selectPrompt = selectPrompt;

// Add event listeners for prompt badges
document.addEventListener('DOMContentLoaded', function () {
  const promptBadges = document.querySelectorAll('.prompt-badge');

  promptBadges.forEach((badge) => {
    badge.addEventListener('click', function () {
      const promptText = this.getAttribute('data-prompt');
      selectPrompt(promptText);
    });
  });

  // Close prompts menu when clicking outside
  document.addEventListener('click', function (event) {
    const promptsMenu = document.getElementById('prompts-menu');
    const promptsBtn = document.getElementById('prompts-btn');

    if (promptsMenu && promptsMenu.classList.contains('show')) {
      if (!promptsMenu.contains(event.target) && !promptsBtn.contains(event.target)) {
        promptsMenu.classList.remove('show');
      }
    }
  });

  // Settings tab switching logic
  const modelsTabBtn = document.getElementById('models-tab-btn');
  const contextTabBtn = document.getElementById('context-tab-btn');
  const modelsTabContent = document.getElementById('models-tab-content');
  const contextTabContent = document.getElementById('context-tab-content');
  if (modelsTabBtn && contextTabBtn && modelsTabContent && contextTabContent) {
    function activateTab(tab) {
      if (tab === 'models') {
        modelsTabBtn.classList.add('active');
        contextTabBtn.classList.remove('active');
        modelsTabContent.style.display = 'block';
        contextTabContent.style.display = 'none';
      } else {
        modelsTabBtn.classList.remove('active');
        contextTabBtn.classList.add('active');
        modelsTabContent.style.display = 'none';
        contextTabContent.style.display = 'block';
      }
    }
    modelsTabBtn.addEventListener('click', function () {
      activateTab('models');
    });
    contextTabBtn.addEventListener('click', function () {
      activateTab('context');
    });
    // Default to models tab
    activateTab('models');
  }
});
window.toggleApiKeyVisibility = toggleApiKeyVisibility;

// Utility: Remove all dev API keys from sessionStorage
function clearDevApiKeys() {
  Object.keys(sessionStorage).forEach((key) => {
    if (key.startsWith('gemini_api_key')) {
      sessionStorage.removeItem(key);
    }
  });
  sessionStorage.removeItem('encrypted_dev_key');
}

document.addEventListener('DOMContentLoaded', async function () {
  // Clear dev keys on page load if in dev mode with a dev key
  const isDevMode = window.isDevModeGlobal;
  if (isDevMode) {
    clearDevApiKeys();
  }

  // Initialize encryption service
  try {
    await window.EncryptionService.initialize();
  } catch (error) {
    console.error('Failed to initialize encryption service:', error);
  }

  // Initialize development mode
  initializeDevelopmentMode();

  // Initialize chat panel draggable functionality
  ChatPanelDragger.init();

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
  if (isDevMode || StorageManager.isKeyValid()) {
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
    addMessage(
      "Hello! I'm your AI job application assistant. I can help you with resume reviews, cover letters, interview prep, and career advice. Click the settings gear to configure your API key.",
      'assistant',
    );
  }
  setupStorageMethodListeners();
  updateModelUsageBadge(); // Initial update

  // Initialize model selection
  const currentModel = StorageManager.getModel();
  setModelSelection(currentModel);

  // Also update on model change
  const modelRadios = document.querySelectorAll('input[name="ai-model"]');
  modelRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      updateModelUsageBadge();
    });
  });

  // At DOMContentLoaded or top-level, enable text selection globally for chat window
  const chatMessages = document.getElementById('chat-messages');
  if (chatMessages) {
    chatMessages.style.userSelect = 'text';
  }

  // Setup expand/collapse chat button listeners
  setupChatExpandCollapseListeners();

  // Initialize context toggle manager
  ContextToggleManager.init();
});

/**
 * Get the decrypted development API key
 * @returns {Promise<string|null>} - The decrypted API key or null if not available
 */
async function getDecryptedDevelopmentKey() {
  try {
    const encryptedKey = sessionStorage.getItem('encrypted_dev_key');
    if (!encryptedKey) {
      return null;
    }

    if (!window.EncryptionService || !window.EncryptionService.isAvailable()) {
      return null;
    }

    const decryptedKey = await window.EncryptionService.decryptApiKey(encryptedKey);
    return decryptedKey;
  } catch (error) {
    console.error('Failed to decrypt development key:', error);
    return null;
  }
}

// Make function globally available
window.getDecryptedDevelopmentKey = getDecryptedDevelopmentKey;

// Make chat control functions globally available
window.expandChatToMax = expandChatToMax;
window.collapseChatToMin = collapseChatToMin;
window.resetChatWidth = resetChatWidth;

// ================= AI Context Sharing Feature =================

/**
 * Handles rendering and state for the AI context sharing section in settings.
 * - Renders a tree view of jobAppData (localStorage) with expand/collapse
 * - Handles multi-select at any depth with parent/child selection logic
 * - Shows live preview of resulting context object
 * - Stores selected paths in sessionStorage
 */
const AIContextSharing = {
  CONTEXT_KEY: 'ai_shared_context_paths',
  TREE_ID: 'context-tree-container',
  PREVIEW_ID: 'context-preview-container',
  SECTION_ID: 'context-sharing-section',

  // Get jobAppData from localStorage (parsed)
  getJobAppData() {
    try {
      const data = localStorage.getItem('jobAppData');
      return data ? JSON.parse(data) : {};
    } catch (e) {
      return {};
    }
  },

  // Get selected paths from sessionStorage
  getSelectedPaths() {
    try {
      const paths = sessionStorage.getItem(this.CONTEXT_KEY);
      return paths ? JSON.parse(paths) : [];
    } catch (e) {
      return [];
    }
  },

  // Set selected paths in sessionStorage
  setSelectedPaths(paths) {
    sessionStorage.setItem(this.CONTEXT_KEY, JSON.stringify(paths));
  },

  // Check if a path is selected
  isPathSelected(path) {
    return this.getSelectedPaths().includes(path);
  },

  // Toggle selection of a path
  togglePath(path) {
    const selected = this.getSelectedPaths();
    const idx = selected.indexOf(path);
    if (idx === -1) {
      selected.push(path);
    } else {
      selected.splice(idx, 1);
    }
    this.setSelectedPaths(selected);
    this.renderTree();
    this.updatePreview();

    // Update context toggle state
    if (ContextToggleManager && ContextToggleManager.updateToggleState) {
      ContextToggleManager.updateToggleState();
    }
  },

  // Get all child paths of a given path
  getChildPaths(path, data) {
    const paths = [];
    const value = this.getValueAtPath(data, path);

    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        const childPath = path ? `${path}[${index}]` : `[${index}]`;
        paths.push(childPath);
        if (typeof item === 'object' && item !== null) {
          paths.push(...this.getChildPaths(childPath, data));
        }
      });
    } else if (typeof value === 'object' && value !== null) {
      Object.keys(value).forEach((key) => {
        const childPath = path ? `${path}.${key}` : key;
        paths.push(childPath);
        if (typeof value[key] === 'object' && value[key] !== null) {
          paths.push(...this.getChildPaths(childPath, data));
        }
      });
    }

    return paths;
  },

  // Get value at a specific path
  getValueAtPath(data, path) {
    if (!path) return data;

    const parts = path.split(/[\.\[\]]/).filter((p) => p !== '');
    let current = data;

    for (const part of parts) {
      if (current && typeof current === 'object') {
        current = current[part];
      } else {
        return undefined;
      }
    }

    return current;
  },

  // Build context object from selected paths
  buildContextObject() {
    const data = this.getJobAppData();
    const selectedPaths = this.getSelectedPaths();
    const result = {};

    selectedPaths.forEach((path) => {
      const value = this.getValueAtPath(data, path);
      if (value !== undefined) {
        this.setValueAtPath(result, path, value);
      }
    });

    return result;
  },

  // Set value at a specific path in the result object
  setValueAtPath(result, path, value) {
    if (!path) return;

    const parts = path.split(/[\.\[\]]/).filter((p) => p !== '');
    let current = result;

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      const nextPart = parts[i + 1];

      if (!current[part]) {
        // Check if next part is numeric (array index)
        current[part] = !isNaN(nextPart) ? [] : {};
      }

      current = current[part];
    }

    const lastPart = parts[parts.length - 1];
    current[lastPart] = value;
  },

  // Render a tree node
  renderTreeNode(key, value, path = '', level = 0) {
    const isSelected = this.isPathSelected(path);
    const isExpandable = typeof value === 'object' && value !== null;
    const indent = level * 20;

    // Check for dark mode
    const isDarkMode = this.isDarkMode();

    const node = document.createElement('div');
    node.className = 'tree-node';
    node.style.marginLeft = `${indent}px`;
    node.style.padding = '4px 0';
    node.style.cursor = 'pointer';
    node.style.userSelect = 'none';

    const displayKey = key || (Array.isArray(value) ? 'Array' : 'Object');
    const displayValue = this.getDisplayValue(value);

    // Dark mode colors
    const bgColor = isSelected ? (isDarkMode ? '#2d3748' : '#e3f2fd') : 'transparent';
    const textColor = isDarkMode ? '#e2e8f0' : '#333';
    const keyColor = isExpandable ? (isDarkMode ? '#60a5fa' : '#007bff') : textColor;
    const valueColor = isDarkMode ? '#a0aec0' : '#666';
    const borderColor = isDarkMode ? '#4a5568' : '#e9ecef';

    node.innerHTML = `
      <div class="tree-node-content ${isSelected ? 'selected' : ''}" 
           style="display: flex; align-items: center; padding: 4px 8px; border-radius: 4px; transition: background-color 0.2s; background-color: ${bgColor}; border: 1px solid ${
      isSelected ? (isDarkMode ? '#60a5fa' : '#2196f3') : 'transparent'
    };">
        ${
          isExpandable
            ? `<span class="tree-toggle" style="margin-right: 6px; font-family: monospace; color: ${keyColor};">${
                this.isExpanded(path) ? '▼' : '▶'
              }</span>`
            : '<span style="width: 18px; margin-right: 6px;"></span>'
        }
        <span class="tree-key" style="font-weight: ${
          isExpandable ? 'bold' : 'normal'
        }; color: ${keyColor};">${displayKey}</span>
        <span class="tree-value" style="margin-left: 8px; color: ${valueColor}; font-size: 12px;">${displayValue}</span>
      </div>
    `;

    const content = node.querySelector('.tree-node-content');
    content.onclick = (e) => {
      e.stopPropagation();
      this.togglePath(path);
    };

    const toggle = node.querySelector('.tree-toggle');
    if (toggle) {
      toggle.onclick = (e) => {
        e.stopPropagation();
        this.toggleExpanded(path);
        this.renderTree();
      };
    }

    return node;
  },

  // Get display value for a node
  getDisplayValue(value) {
    if (Array.isArray(value)) {
      return `[${value.length} items]`;
    } else if (typeof value === 'object' && value !== null) {
      return `{${Object.keys(value).length} fields}`;
    } else if (typeof value === 'string') {
      return `"${value.length > 20 ? value.substring(0, 20) + '...' : value}"`;
    } else {
      return String(value);
    }
  },

  // Check if a node is expanded
  isExpanded(path) {
    const expanded = sessionStorage.getItem('ai_context_expanded') || '[]';
    try {
      return JSON.parse(expanded).includes(path);
    } catch (e) {
      return false;
    }
  },

  // Toggle expanded state
  toggleExpanded(path) {
    const expanded = sessionStorage.getItem('ai_context_expanded') || '[]';
    let expandedPaths = [];
    try {
      expandedPaths = JSON.parse(expanded);
    } catch (e) {
      expandedPaths = [];
    }

    const idx = expandedPaths.indexOf(path);
    if (idx === -1) {
      expandedPaths.push(path);
    } else {
      expandedPaths.splice(idx, 1);
    }

    sessionStorage.setItem('ai_context_expanded', JSON.stringify(expandedPaths));
  },

  // Render the tree recursively
  renderTreeRecursive(data, path = '', level = 0) {
    const container = document.createElement('div');
    container.className = 'tree-children';

    if (Array.isArray(data)) {
      data.forEach((item, index) => {
        const childPath = path ? `${path}[${index}]` : `[${index}]`;
        const node = this.renderTreeNode(index, item, childPath, level);
        container.appendChild(node);

        if (this.isExpanded(childPath) && typeof item === 'object' && item !== null) {
          const children = this.renderTreeRecursive(item, childPath, level + 1);
          container.appendChild(children);
        }
      });
    } else if (typeof data === 'object' && data !== null) {
      Object.keys(data).forEach((key) => {
        const childPath = path ? `${path}.${key}` : key;
        const node = this.renderTreeNode(key, data[key], childPath, level);
        container.appendChild(node);

        if (this.isExpanded(childPath) && typeof data[key] === 'object' && data[key] !== null) {
          const children = this.renderTreeRecursive(data[key], childPath, level + 1);
          container.appendChild(children);
        }
      });
    }

    return container;
  },

  // Render the entire tree
  renderTree() {
    const container = document.getElementById(this.TREE_ID);
    if (!container) return;

    // Check for dark mode
    const isDarkMode = this.isDarkMode();

    container.innerHTML = '';
    const data = this.getJobAppData();

    if (!data || Object.keys(data).length === 0) {
      container.innerHTML = `<div style="color: ${
        isDarkMode ? '#a0aec0' : '#888'
      }; padding: 16px; text-align: center;">No app data found in localStorage.</div>`;
      return;
    }

    // Update container styling for dark mode
    container.style.backgroundColor = isDarkMode ? '#2d3748' : '#f8f9fa';
    container.style.borderColor = isDarkMode ? '#4a5568' : '#e9ecef';
    container.style.color = isDarkMode ? '#e2e8f0' : '#333';

    const tree = this.renderTreeRecursive(data);
    container.appendChild(tree);
  },

  // Update the live preview
  updatePreview() {
    const previewContainer = document.getElementById(this.PREVIEW_ID);
    if (!previewContainer) return;

    // Check for dark mode
    const isDarkMode = this.isDarkMode();

    const contextObject = this.buildContextObject();
    const selectedPaths = this.getSelectedPaths();

    if (selectedPaths.length === 0) {
      previewContainer.innerHTML = `<div style="color: ${
        isDarkMode ? '#a0aec0' : '#888'
      }; font-style: italic;">No context selected</div>`;
      return;
    }

    const previewBg = isDarkMode ? '#2d3748' : '#f8f9fa';
    const previewBorder = isDarkMode ? '#4a5568' : '#e9ecef';
    const previewText = isDarkMode ? '#e2e8f0' : '#333';
    const titleColor = isDarkMode ? '#e2e8f0' : '#333';

    previewContainer.innerHTML = `
      <div style="margin-bottom: 8px; font-weight: bold; color: ${titleColor};">Selected Context Preview:</div>
      <pre style="background: ${previewBg}; padding: 12px; border-radius: 4px; font-size: 12px; max-height: 200px; overflow-y: auto; border: 1px solid ${previewBorder}; color: ${previewText};">${JSON.stringify(
      contextObject,
      null,
      2,
    )}</pre>
    `;
  },

  // Initialize the section
  init() {
    this.renderTree();
    this.updatePreview();

    // Add theme change listeners
    this.setupThemeListeners();
  },

  // Setup theme change listeners
  setupThemeListeners() {
    // Listen for theme toggle events
    const themeToggle = document.getElementById('themeToggleDesktop');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        setTimeout(() => {
          this.renderTree();
          this.updatePreview();
        }, 100); // Small delay to ensure theme has changed
      });
    }

    // Listen for Bootstrap theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-bs-theme') {
          setTimeout(() => {
            this.renderTree();
            this.updatePreview();
          }, 100);
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-bs-theme'],
    });
  },

  // Get current theme more accurately - following the app's theme system
  getCurrentTheme() {
    // Check Bootstrap theme attribute (set by ThemeManager)
    const bootstrapTheme = document.documentElement.getAttribute('data-bs-theme');
    if (bootstrapTheme === 'dark' || bootstrapTheme === 'light') {
      return bootstrapTheme;
    }

    // Check for theme classes (set by ThemeManager)
    if (document.documentElement.classList.contains('theme-dark')) return 'dark';
    if (document.documentElement.classList.contains('theme-light')) return 'light';

    // Fallback to development mode check
    if (document.body.classList.contains('development-mode')) return 'dark';

    return 'light';
  },

  // Check for dark mode
  isDarkMode() {
    return this.getCurrentTheme() === 'dark';
  },

  // Setup theme change listeners - following the app's theme system
  setupThemeListeners() {
    // Listen for theme toggle events through the app's system
    const themeToggle = document.getElementById('themeToggleDesktop');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        // Use a longer delay to ensure the app's theme manager has processed the change
        setTimeout(() => {
          this.renderTree();
          this.updatePreview();
        }, 200);
      });
    }

    // Listen for Bootstrap theme changes (set by ThemeManager)
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-bs-theme') {
          setTimeout(() => {
            this.renderTree();
            this.updatePreview();
          }, 100);
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-bs-theme'],
    });

    // Also listen for theme class changes
    const classObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          const target = mutation.target;
          if (target.classList.contains('theme-dark') || target.classList.contains('theme-light')) {
            setTimeout(() => {
              this.renderTree();
              this.updatePreview();
            }, 100);
          }
        }
      });
    });

    classObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
  },
};

// Patch into openSettings to render context tree
const origOpenSettings = openSettings;
openSettings = async function () {
  await origOpenSettings.apply(this, arguments);
  AIContextSharing.init();
};

// Patch into loadCurrentSettings to re-render context tree on settings reload
const origLoadCurrentSettings = loadCurrentSettings;
loadCurrentSettings = async function () {
  await origLoadCurrentSettings.apply(this, arguments);
  AIContextSharing.renderTree();
  AIContextSharing.updatePreview();
};

// Patch sendMessage to include shared_context if any context is selected
const origSendMessage = sendMessage;
sendMessage = async function (options = {}) {
  // Only set shared_context if the context sharing toggle is enabled
  if (ContextToggleManager.isContextEnabled()) {
    const contextObject = AIContextSharing.buildContextObject();
    if (Object.keys(contextObject).length > 0) {
      options.shared_context = contextObject;
    }
  }

  // Call the original sendMessage function
  return await origSendMessage.call(this, options);
};
// ================= END AI Context Sharing Feature =================

// Context Toggle Manager
const ContextToggleManager = {
  CONTEXT_KEY: 'ai_shared_context_paths',

  init() {
    this.setupToggle();
    this.updateToggleState();
    this.setupTooltip();
  },

  setupToggle() {
    const toggle = document.getElementById('context-toggle');
    const textElement = document.querySelector('.context-toggle-text');

    if (!toggle || !textElement) {
      return;
    }

    // Update initial state
    this.updateToggleState();

    // Add change event listener
    toggle.addEventListener('change', () => {
      this.updateToggleState();
      // Update popover content when toggle changes
      const wrapper = document.getElementById('context-toggle-wrapper');
      if (wrapper && this.popoverInstance) {
        this.updatePopoverContent(wrapper);
      }
    });
  },

  setupTooltip() {
    const wrapper = document.getElementById('context-toggle-wrapper');
    const tooltip = document.getElementById('context-toggle-tooltip');

    if (!wrapper) {
      return;
    }

    // Remove old tooltip if it exists
    if (tooltip) {
      tooltip.remove();
    }

    // Create custom tooltip element
    const customTooltip = document.createElement('div');
    customTooltip.id = 'context-toggle-tooltip';
    customTooltip.className = 'custom-tooltip';

    // Add theme class if dark theme is active
    if (document.body.classList.contains('theme-dark')) {
      customTooltip.classList.add('theme-dark');
    }

    customTooltip.style.cssText = `
      position: absolute;
      z-index: 9999;
      border-radius: 8px;
      max-width: 350px;
      font-size: 13px;
      line-height: 1.4;
      display: none;
      pointer-events: auto;
    `;

    document.body.appendChild(customTooltip);

    // Update tooltip content
    this.updateCustomTooltipContent(customTooltip);

    // Store references
    this.tooltipElement = customTooltip;
    this.tooltipWrapper = wrapper;

    // Add event listeners
    let hideTimeout;

    wrapper.addEventListener('mouseenter', () => {
      clearTimeout(hideTimeout);
      this.showTooltip();
    });

    wrapper.addEventListener('mouseleave', (e) => {
      // Check if moving to tooltip
      if (customTooltip.contains(e.relatedTarget)) {
        return;
      }

      hideTimeout = setTimeout(() => {
        if (!customTooltip.matches(':hover') && !wrapper.matches(':hover')) {
          this.hideTooltip();
        }
      }, 300);
    });

    // Keep tooltip open when hovering over it
    customTooltip.addEventListener('mouseenter', () => {
      clearTimeout(hideTimeout);
    });

    customTooltip.addEventListener('mouseleave', (e) => {
      if (!wrapper.contains(e.relatedTarget)) {
        hideTimeout = setTimeout(() => {
          this.hideTooltip();
        }, 200);
      }
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('tooltip-close-btn')) {
        this.hideTooltip();
        return;
      }

      if (!customTooltip.contains(e.target) && !wrapper.contains(e.target)) {
        this.hideTooltip();
      }
    });

    // Update position on scroll/resize
    window.addEventListener('resize', () => this.updateTooltipPosition());
    window.addEventListener('scroll', () => this.updateTooltipPosition(), true);

    // Listen for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          if (this.tooltipElement) {
            if (document.body.classList.contains('theme-dark')) {
              this.tooltipElement.classList.add('theme-dark');
            } else {
              this.tooltipElement.classList.remove('theme-dark');
            }
          }
        }
      });
    });

    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  },

  showTooltip() {
    if (!this.tooltipElement || !this.tooltipWrapper) return;

    // Don't show tooltip if toggle is OFF
    const toggle = document.getElementById('context-toggle');
    if (toggle && !toggle.checked) {
      return;
    }

    this.updateCustomTooltipContent(this.tooltipElement);
    this.updateTooltipTheme();

    // Show tooltip first to calculate its dimensions
    this.tooltipElement.style.display = 'block';
    void this.tooltipElement.offsetWidth; // Force reflow

    // Now position it correctly
    this.updateTooltipPosition();
  },

  updateTooltipTheme() {
    if (!this.tooltipElement) return;

    if (document.body.classList.contains('theme-dark')) {
      this.tooltipElement.classList.add('theme-dark');
    } else {
      this.tooltipElement.classList.remove('theme-dark');
    }
  },

  hideTooltip() {
    if (this.tooltipElement) {
      this.tooltipElement.style.display = 'none';
    }
  },

  updateTooltipPosition() {
    if (!this.tooltipElement || !this.tooltipWrapper) return;

    const wrapperRect = this.tooltipWrapper.getBoundingClientRect();
    const tooltipRect = this.tooltipElement.getBoundingClientRect();

    // Calculate center position
    let left = wrapperRect.left + wrapperRect.width / 2 - tooltipRect.width / 2;
    let top;

    // Try to position above first, then below if not enough space
    const spaceAbove = wrapperRect.top;
    const spaceBelow = window.innerHeight - wrapperRect.bottom;
    const tooltipHeight = tooltipRect.height;

    if (spaceAbove >= tooltipHeight + 50) {
      // Position above with gap
      top = wrapperRect.top - tooltipHeight - 50;
    } else if (spaceBelow >= tooltipHeight + 50) {
      // Position below with gap
      top = wrapperRect.bottom + 50;
    } else {
      // If neither fits, position above anyway and let it be clipped
      top = wrapperRect.top - tooltipHeight - 50;
    }

    // Ensure tooltip stays within viewport horizontally
    const viewportWidth = window.innerWidth;

    if (left < 10) left = 10;
    if (left + tooltipRect.width > viewportWidth - 10) {
      left = viewportWidth - tooltipRect.width - 10;
    }

    this.tooltipElement.style.left = `${left}px`;
    this.tooltipElement.style.top = `${top}px`;
  },

  updateCustomTooltipContent(tooltipElement) {
    const selectedPaths = this.getSelectedPaths();
    const contextObject = this.buildContextObject();

    let content = '<div class="tooltip-header">Context Information</div>';
    content += '<div class="tooltip-body">';

    if (selectedPaths.length > 0) {
      content += '<p>Currently sharing the following job data with AI:</p>';
      content += '<div class="context-data-preview">';

      Object.entries(contextObject).forEach(([key, value]) => {
        content += `<div style="margin-bottom: 6px; word-break: break-word;"><strong>${key}:</strong> ${JSON.stringify(
          value,
        ).substring(0, 100)}...</div>`;
      });

      content += '</div>';
    } else {
      content += '<p>No job data is currently selected to share.</p>';
      content += '<div class="context-data-preview empty">';
      content +=
        '<i class="fas fa-info-circle"></i> Go to chat settings to select job data to share with AI.';
      content += '</div>';
    }

    content += '<div class="tooltip-footer">';
    content +=
      '<i class="fas fa-lightbulb"></i> Toggle off to ask general questions without sharing your job data.';
    content += '</div>';
    content += '<button type="button" class="tooltip-close-btn">×</button>';
    content += '</div>';

    tooltipElement.innerHTML = content;

    // Update theme class if needed
    if (document.body.classList.contains('theme-dark')) {
      tooltipElement.classList.add('theme-dark');
    } else {
      tooltipElement.classList.remove('theme-dark');
    }
  },

  // Bootstrap popover handles positioning automatically

  updateToggleState() {
    const toggle = document.getElementById('context-toggle');
    const textElement = document.querySelector('.context-toggle-text');

    if (!toggle || !textElement) {
      return;
    }

    const selectedPaths = this.getSelectedPaths();
    const hasContext = selectedPaths.length > 0;

    if (hasContext) {
      toggle.disabled = false;
      textElement.textContent = 'Share my job data';
    } else {
      toggle.disabled = true;
      textElement.textContent = 'No job data to share';
    }

    // Update tooltip content when toggle state changes
    if (this.tooltipElement) {
      this.updateCustomTooltipContent(this.tooltipElement);
    }
  },

  ensurePopoverInitialized() {
    const wrapper = document.getElementById('context-toggle-wrapper');
    if (!wrapper) return;

    // If popover instance doesn't exist or is disposed, reinitialize
    if (!this.popoverInstance || !this.popoverInstance._element) {
      this.setupTooltip();
    }
  },

  formatContextPreview(data) {
    if (!data || Object.keys(data).length === 0) {
      return '<span class="empty">No data selected</span>';
    }

    const preview = [];
    const maxItems = 2; // Reduced from 3 to make tooltip even more compact
    let itemCount = 0;

    const addToPreview = (obj, prefix = '') => {
      for (const [key, value] of Object.entries(obj)) {
        if (itemCount >= maxItems) {
          preview.push('<span class="empty">... and more</span>');
          return;
        }

        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          addToPreview(value, fullKey);
        } else {
          const displayValue = Array.isArray(value)
            ? `[${value.length} items]`
            : typeof value === 'string'
            ? `"${value.substring(0, 20)}${value.length > 20 ? '...' : ''}"`
            : String(value);
          preview.push(
            `<div style="margin-bottom: 4px;"><strong>${fullKey}:</strong> ${displayValue}</div>`,
          );
          itemCount++;
        }
      }
    };

    addToPreview(data);
    return preview.join('');
  },

  getSelectedPaths() {
    try {
      const paths = sessionStorage.getItem(this.CONTEXT_KEY);
      return paths ? JSON.parse(paths) : [];
    } catch (e) {
      return [];
    }
  },

  buildContextObject() {
    const data = this.getJobAppData();
    const selectedPaths = this.getSelectedPaths();
    const result = {};

    selectedPaths.forEach((path) => {
      const value = this.getValueAtPath(data, path);
      if (value !== undefined) {
        this.setValueAtPath(result, path, value);
      }
    });

    return result;
  },

  getJobAppData() {
    try {
      const data = localStorage.getItem('jobAppData');
      return data ? JSON.parse(data) : {};
    } catch (e) {
      return {};
    }
  },

  getValueAtPath(data, path) {
    if (!path) return data;

    const parts = path.split(/[\.\[\]]/).filter((p) => p !== '');
    let current = data;

    for (const part of parts) {
      if (current && typeof current === 'object') {
        current = current[part];
      } else {
        return undefined;
      }
    }

    return current;
  },

  setValueAtPath(result, path, value) {
    if (!path) return;

    const parts = path.split(/[\.\[\]]/).filter((p) => p !== '');
    let current = result;

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      const nextPart = parts[i + 1];

      if (!current[part]) {
        current[part] = !isNaN(nextPart) ? [] : {};
      }

      current = current[part];
    }

    const lastPart = parts[parts.length - 1];
    current[lastPart] = value;
  },

  isContextEnabled() {
    const toggle = document.getElementById('context-toggle');
    return toggle ? toggle.checked : false;
  },

  getContextForMessage() {
    if (!this.isContextEnabled()) {
      return null;
    }

    const selectedPaths = this.getSelectedPaths();
    if (selectedPaths.length === 0) {
      return null;
    }

    return this.buildContextObject();
  },
};
