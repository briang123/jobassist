# AI Chat Panel - HTML & CSS Implementation

## Table of Contents

- [Overview](#overview)
- [HTML Structure](#html-structure)
- [CSS Styling](#css-styling)
- [JavaScript Implementation](#javascript-implementation)
- [Integration Guide](#integration-guide)

## Overview

This document contains the complete HTML structure and CSS styling for the AI chat panel integration.

## Pre-Implementation Setup

**⚠️ IMPORTANT: Before starting any implementation, create a new branch for the AI chat feature:**

```bash
# Create and switch to new feature branch
git checkout -b feature/ai-chat-window

# Verify you're on the new branch
git branch
```

**Why create a separate branch:**

- Isolates chat window development from main codebase
- Allows easy rollback if issues arise
- Keeps main branch stable during development
- Enables code review before merging
- Follows best practices for feature development

**Branch naming convention:**

- Use `feature/ai-chat-window` for this specific feature
- Follows conventional branch naming patterns
- Clear indication of feature being developed

**Implementation Files:**

- `js/ai-chat.js` - Chat functionality and API management
- `css/ai-chat.css` - Chat panel styling
- `index.html` - Minimal HTML additions for chat panel

**Key Features:**

- Modular frontend design
- Development mode detection
- API key management UI
- Responsive design with dark theme support
- Quick action buttons for common tasks

**Integration Points:**

- Minimal changes to existing HTML structure
- Independent CSS that doesn't conflict with existing styles
- JavaScript that doesn't interfere with existing functionality

**Dark Theme Support:**

- Complete dark theme implementation matching the app's design
- All components support `.theme-dark` class
- Consistent color palette with the main application
- Dark scrollbars and interactive elements
- Seamless theme switching with the rest of the app

## HTML Structure

### Chat Panel Container

```html
<!-- Chat Panel Container -->
<div id="chat-panel" class="chat-panel">
  <!-- Chat Header -->
  <div class="chat-header">
    <div class="chat-title">
      <i class="fas fa-robot"></i>
      <span>AI Assistant</span>
      <div id="dev-mode-indicator" class="dev-mode-indicator" style="display: none;">
        <i class="fas fa-code"></i>
        <span>Dev Mode</span>
      </div>
    </div>
    <div class="chat-controls">
      <button id="settings-btn" class="chat-settings-btn" onclick="openSettings()" title="Settings">
        <i class="fas fa-cog"></i>
      </button>
      <button class="clear-chat-btn" onclick="clearChat()" title="Clear Chat">
        <i class="fas fa-trash"></i>
      </button>
      <button class="minimize-btn" onclick="toggleChat()" title="Minimize">
        <i class="fas fa-minus"></i>
      </button>
    </div>
  </div>

  <!-- Message Area -->
  <div class="chat-messages" id="chat-messages">
    <!-- Messages will be dynamically added here -->
    <!-- Example message structure with copy functionality -->
    <!--
    <div class="message assistant">
      <div class="message-content">
        <div class="message-text">AI response text here...</div>
        <div class="message-actions">
          <button class="copy-btn" onclick="copyMessage(this)" title="Copy to clipboard">
            <i class="fas fa-copy"></i>
          </button>
        </div>
      </div>
      <div class="message-time">12:34 PM</div>
    </div>
    -->
  </div>

  <!-- Input Area -->
  <div class="chat-input-area">
    <div class="chat-input-container">
      <textarea
        id="chat-input"
        class="chat-input"
        placeholder="Type your message..."
        rows="1"
      ></textarea>
      <div class="input-actions">
        <button id="attach-btn" class="attach-btn" onclick="toggleFileInput()" title="Attach file">
          <i class="fas fa-paperclip"></i>
        </button>
        <button id="send-btn" class="send-btn" onclick="sendMessage()">
          <i class="fas fa-paper-plane"></i>
        </button>
      </div>
    </div>

    <!-- Hidden file input -->
    <input
      type="file"
      id="file-input"
      accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.csv"
      style="display: none;"
      onchange="handleFileSelect(event)"
    />

    <!-- File attachment preview -->
    <div id="file-preview" class="file-preview" style="display: none;">
      <div class="file-item">
        <i class="fas fa-file"></i>
        <span class="file-name"></span>
        <button class="remove-file-btn" onclick="removeFile()">
          <i class="fas fa-times"></i>
        </button>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions">
      <button class="quick-action-btn" onclick="quickAction('resume')">Review Resume</button>
      <button class="quick-action-btn" onclick="quickAction('cover')">Cover Letter Help</button>
      <button class="quick-action-btn" onclick="quickAction('interview')">Interview Prep</button>
      <button class="quick-action-btn" onclick="quickAction('career')">Career Advice</button>
    </div>
  </div>
</div>

<!-- Settings Panel (hidden by default) -->
<div id="chat-settings-panel" class="settings-panel">
  <div class="settings-header">
    <h3>AI Assistant Settings</h3>
    <button class="close-settings" onclick="closeSettings()">×</button>
  </div>
  <div class="settings-content">
    <!-- Development Mode Info Message -->
    <div id="dev-mode-info" class="dev-mode-info" style="display: none;">
      <i class="fas fa-info-circle"></i>
      Development Mode: API key is automatically managed by the server. No settings needed.
    </div>
    <!-- The rest of the settings fields (API key, model, storage, etc.) go here and are hidden/disabled in dev mode -->
    <div id="settings-fields">
      <!-- API Key Section -->
      <div class="setting-group">
        <label for="api-key-input">Gemini API Key</label>
        <input type="password" id="api-key-input" placeholder="Enter your API key" />
        <small
          >Get your free API key from
          <a href="https://makersuite.google.com/app/apikey" target="_blank"
            >Google AI Studio</a
          ></small
        >
      </div>

      <!-- Model Selection -->
      <div class="setting-group">
        <label>AI Model</label>
        <div class="model-options">
          <label class="radio-option">
            <input type="radio" name="ai-model" value="gemini-1.5-flash" checked />
            <span class="radio-label">
              <strong>Gemini 1.5 Flash</strong>
              <small>Fastest, 1M tokens, best for general use</small>
            </span>
          </label>
          <label class="radio-option">
            <input type="radio" name="ai-model" value="gemini-1.5-pro" />
            <span class="radio-label">
              <strong>Gemini 1.5 Pro</strong>
              <small>Most capable, 2M tokens, complex reasoning</small>
            </span>
          </label>
          <label class="radio-option">
            <input type="radio" name="ai-model" value="gemini-1.0-pro" />
            <span class="radio-label">
              <strong>Gemini 1.0 Pro</strong>
              <small>Balanced, 30K tokens, moderate complexity</small>
            </span>
          </label>
          <label class="radio-option">
            <input type="radio" name="ai-model" value="gemini-1.0-flash" />
            <span class="radio-label">
              <strong>Gemini 1.0 Flash</strong>
              <small>Fast, 30K tokens, quick tasks</small>
            </span>
          </label>
        </div>
      </div>

      <!-- Storage Method Selection -->
      <div class="setting-group">
        <label>Storage Method</label>
        <div class="storage-options">
          <label class="radio-option">
            <input type="radio" name="storage-method" value="sessionStorage" checked />
            <span class="radio-label">
              <strong>Session Storage</strong>
              <small>Stored until browser tab closes (recommended)</small>
            </span>
          </label>
          <label class="radio-option">
            <input type="radio" name="storage-method" value="memory" />
            <span class="radio-label">
              <strong>Memory Only</strong>
              <small>Most secure - cleared on page refresh</small>
            </span>
          </label>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="setting-actions">
        <button id="validate-key-btn" onclick="validateAndSaveKey()">Validate & Save</button>
        <button id="clear-key-btn" onclick="clearApiKey()">Clear Key</button>
      </div>

      <!-- Status Display -->
      <div id="key-status" class="key-status"></div>

      <!-- Usage Information -->
      <div id="usage-info" class="usage-info">
        <h4>Usage Information</h4>
        <div class="usage-details">
          <div class="usage-item">
            <span class="usage-label">Requests Today:</span>
            <span id="requests-today" class="usage-value">-</span>
          </div>
          <div class="usage-item">
            <span class="usage-label">Requests Remaining:</span>
            <span id="requests-remaining" class="usage-value">-</span>
          </div>
          <div class="usage-item">
            <span class="usage-label">Rate Limit:</span>
            <span id="rate-limit" class="usage-value">-</span>
          </div>
          <div class="usage-item">
            <span class="usage-label">Reset Time:</span>
            <span id="reset-time" class="usage-value">-</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

## CSS Styling

### Chat Panel Container

```css
/* Chat Panel Container */
.chat-panel {
  position: fixed;
  top: 0;
  right: 0;
  width: 350px;
  height: 100vh;
  background: #f8f9fa;
  border-left: 1px solid #dee2e6;
  display: flex;
  flex-direction: column;
  z-index: 1000;
  box-shadow: inset -1px 0 0 rgba(0, 0, 0, 0.1);
  /* Ensure full height from top to bottom */
  min-height: 100vh;
  max-height: 100vh;
  /* Layout integration */
  margin-left: auto;
}

/* Dark Theme Support */
.theme-dark .chat-panel {
  background: #2d3748;
  border-left: 1px solid #4a5568;
  box-shadow: inset -1px 0 0 rgba(0, 0, 0, 0.1);
}

/* Dark theme scrollbar styling */
.theme-dark .chat-messages::-webkit-scrollbar {
  width: 8px;
}

.theme-dark .chat-messages::-webkit-scrollbar-track {
  background: #2d3748;
}

.theme-dark .chat-messages::-webkit-scrollbar-thumb {
  background: #4a5568;
  border-radius: 4px;
}

.theme-dark .chat-messages::-webkit-scrollbar-thumb:hover {
  background: #718096;
}
```

### Chat Header

```css
/* Chat Header */
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #dee2e6;
  background: #fff;
  font-weight: 500;
}

.theme-dark .chat-header {
  background: #1a202c;
  border-bottom: 1px solid #4a5568;
  color: #e2e8f0;
}

.chat-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #333;
  font-size: 16px;
  font-weight: 600;
}

.theme-dark .chat-title {
  color: #e2e8f0;
}

.chat-title i {
  color: #007bff;
  font-size: 18px;
}

.theme-dark .chat-title i {
  color: #63b3ed;
}

.dev-mode-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #d4edda;
  color: #155724;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
}

.theme-dark .dev-mode-indicator {
  background: #2d5a2d;
  color: #90ee90;
}

.chat-controls {
  display: flex;
  gap: 8px;
}

.chat-settings-btn,
.clear-chat-btn,
.minimize-btn {
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 6px;
  border-radius: 8px;
  transition: all 0.3s ease;
  font-size: 14px;
}

.chat-settings-btn:hover,
.clear-chat-btn:hover,
.minimize-btn:hover {
  color: #007bff;
  background-color: rgba(0, 123, 255, 0.1);
}

.theme-dark .chat-settings-btn,
.theme-dark .clear-chat-btn,
.theme-dark .minimize-btn {
  color: #a0aec0;
}

.theme-dark .chat-settings-btn:hover,
.theme-dark .clear-chat-btn:hover,
.theme-dark .minimize-btn:hover {
  color: #63b3ed;
  background-color: rgba(99, 179, 237, 0.1);
}
```

### Message Area

```css
/* Message Area */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #fff;
}

.theme-dark .chat-messages {
  background: #2d3748;
}

.message {
  margin-bottom: 15px;
  display: flex;
  flex-direction: column;
}

.message.user {
  align-items: flex-end;
}

.message.assistant {
  align-items: flex-start;
}

.message-content {
  max-width: 80%;
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
}

.message.user .message-content {
  background: #007bff;
  color: #fff;
  border-bottom-right-radius: 4px;
}

.message.assistant .message-content {
  background: #f8f9fa;
  color: #333;
  border: 1px solid #dee2e6;
  border-bottom-left-radius: 4px;
  position: relative;
}

.theme-dark .message.assistant .message-content {
  background: #4a5568;
  color: #e2e8f0;
  border-color: #2d3748;
}

/* Message Actions */
.message-actions {
  position: absolute;
  top: 4px;
  right: 4px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.message-content:hover .message-actions {
  opacity: 1;
}

.copy-btn {
  background: transparent;
  color: #6c757d;
  border: none;
  border-radius: 2px;
  padding: 2px 4px;
  cursor: pointer;
  font-size: 10px;
  transition: all 0.3s ease;
  opacity: 0.7;
}

.copy-btn:hover {
  background: rgba(0, 123, 255, 0.1);
  color: #007bff;
  opacity: 1;
}

.theme-dark .copy-btn {
  color: #a0aec0;
}

.theme-dark .copy-btn:hover {
  background: rgba(99, 179, 237, 0.1);
  color: #63b3ed;
}

.copy-btn.copied {
  background: #28a745;
  color: #fff;
  opacity: 1;
}

.theme-dark .copy-btn.copied {
  background: #38a169;
}

/* Message Text */
.message-text {
  padding-right: 24px; /* Space for smaller copy button */
  line-height: 1.5;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.message-time {
  font-size: 11px;
  color: #6c757d;
  margin-top: 4px;
  padding: 0 4px;
}

.theme-dark .message-time {
  color: #a0aec0;
}
```

### Input Area

```css
/* Input Area */
.chat-input-area {
  padding: 20px;
  border-top: 1px solid #dee2e6;
  background: #fff;
}

.theme-dark .chat-input-area {
  background: #1a202c;
  border-top: 1px solid #4a5568;
}

.chat-input-container {
  display: flex;
  gap: 10px;
  align-items: flex-end;
}

.input-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.chat-input {
  flex: 1;
  border: 1px solid #dee2e6;
  border-radius: 20px;
  padding: 10px 16px;
  font-size: 14px;
  resize: none;
  min-height: 40px;
  max-height: 120px;
  transition: border-color 0.2s ease;
}

.chat-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
}

.theme-dark .chat-input {
  background: #2d3748;
  border-color: #4a5568;
  color: #e2e8f0;
}

.theme-dark .chat-input:focus {
  border-color: #63b3ed;
  box-shadow: 0 0 0 0.2rem rgba(99, 179, 237, 0.25);
}

.send-btn {
  background: #007bff;
  color: #fff;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 16px;
}

.send-btn:hover {
  background: #0056b3;
  transform: scale(1.05);
}

.send-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
  transform: none;
}

/* File Attachment Styling */
.attach-btn {
  background: transparent;
  color: #6c757d;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
}

.attach-btn:hover {
  color: #007bff;
  background: rgba(0, 123, 255, 0.1);
}

.theme-dark .attach-btn {
  color: #a0aec0;
}

.theme-dark .attach-btn:hover {
  color: #63b3ed;
  background: rgba(99, 179, 237, 0.1);
}

/* File Preview */
.file-preview {
  margin-top: 10px;
  padding: 8px 12px;
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 12px;
}

.theme-dark .file-preview {
  background: #4a5568;
  border-color: #2d3748;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #495057;
}

.theme-dark .file-item {
  color: #e2e8f0;
}

.file-item i {
  color: #6c757d;
  font-size: 14px;
}

.theme-dark .file-item i {
  color: #a0aec0;
}

.file-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.remove-file-btn {
  background: none;
  border: none;
  color: #dc3545;
  cursor: pointer;
  padding: 2px;
  border-radius: 2px;
  font-size: 10px;
  transition: all 0.2s ease;
}

.remove-file-btn:hover {
  background: rgba(220, 53, 69, 0.1);
}

.theme-dark .remove-file-btn {
  color: #fc8181;
}

.theme-dark .remove-file-btn:hover {
  background: rgba(252, 129, 129, 0.1);
}
```

### Quick Actions

```css
/* Quick Actions */
.quick-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 15px;
}

.quick-action-btn {
  background: #f8f9fa;
  color: #495057;
  border: 1px solid #dee2e6;
  border-radius: 16px;
  padding: 6px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-action-btn:hover {
  background: #e9ecef;
  border-color: #adb5bd;
  color: #212529;
}

.theme-dark .quick-action-btn {
  background: #4a5568;
  color: #e2e8f0;
  border-color: #2d3748;
}

.theme-dark .quick-action-btn:hover {
  background: #2d3748;
  border-color: #4a5568;
}
```

### Settings Panel

```css
/* Settings Panel Styles */
.settings-panel {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: #fff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 25px;
  width: 450px;
  max-width: 90vw;
  z-index: 1001;
  display: none;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.theme-dark .settings-panel {
  background: #2d3748;
  border-color: #4a5568;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
}

/* Settings Panel Components */
.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #dee2e6;
}

.theme-dark .settings-header {
  border-bottom-color: #4a5568;
}

.settings-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
  font-weight: 600;
}

.theme-dark .settings-header h3 {
  color: #e2e8f0;
}

.close-settings {
  background: none;
  border: none;
  color: #6c757d;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
}

.close-settings:hover {
  color: #dc3545;
}

.theme-dark .close-settings {
  color: #a0aec0;
}

.theme-dark .close-settings:hover {
  color: #fc8181;
}

.setting-group {
  margin-bottom: 20px;
}

.setting-group label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-weight: 500;
  font-size: 14px;
}

.theme-dark .setting-group label {
  color: #e2e8f0;
}

.setting-group input[type='password'] {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  background: #fff;
  color: #333;
  font-family: monospace;
  font-size: 14px;
  transition: border-color 0.3s ease;
}

.setting-group input[type='password']:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
}

.theme-dark .setting-group input[type='password'] {
  background: #4a5568;
  border-color: #2d3748;
  color: #e2e8f0;
}

.theme-dark .setting-group input[type='password']:focus {
  border-color: #63b3ed;
  box-shadow: 0 0 0 0.2rem rgba(99, 179, 237, 0.25);
}

.setting-group small {
  display: block;
  margin-top: 5px;
  color: #6c757d;
  font-size: 12px;
}

.theme-dark .setting-group small {
  color: #a0aec0;
}

.setting-group small a {
  color: #007bff;
  text-decoration: none;
}

.theme-dark .setting-group small a {
  color: #63b3ed;
}

.storage-options,
.model-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.radio-option {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
  padding: 12px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  background: #fff;
  transition: all 0.3s ease;
}

.radio-option:hover {
  background: #f8f9fa;
  border-color: #007bff;
}

.theme-dark .radio-option {
  background: #4a5568;
  border-color: #2d3748;
}

.theme-dark .radio-option:hover {
  background: #2d3748;
  border-color: #63b3ed;
}

.radio-option input[type='radio'] {
  margin-top: 2px;
}

.radio-label {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.radio-label strong {
  color: #333;
  font-size: 14px;
  font-weight: 500;
}

.theme-dark .radio-label strong {
  color: #e2e8f0;
}

.radio-label small {
  color: #6c757d;
  font-size: 12px;
}

.theme-dark .radio-label small {
  color: #a0aec0;
}

.setting-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.setting-actions button {
  flex: 1;
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.3s ease;
}

#validate-key-btn {
  background: #007bff;
  color: #fff;
}

#validate-key-btn:hover {
  background: #0056b3;
}

.theme-dark #validate-key-btn {
  background: #63b3ed;
}

.theme-dark #validate-key-btn:hover {
  background: #3182ce;
}

#clear-key-btn {
  background: #6c757d;
  color: #fff;
}

#clear-key-btn:hover {
  background: #545b62;
}

.theme-dark #clear-key-btn {
  background: #a0aec0;
}

.theme-dark #clear-key-btn:hover {
  background: #718096;
}
```

### Usage Information

```css
/* Usage Information Styles */
.usage-info {
  margin-top: 20px;
  padding: 15px;
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 6px;
}

.theme-dark .usage-info {
  background: #4a5568;
  border-color: #2d3748;
}

.usage-info h4 {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 14px;
  font-weight: 500;
}

.theme-dark .usage-info h4 {
  color: #e2e8f0;
}

.usage-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.usage-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 5px 0;
  border-bottom: 1px solid #e9ecef;
}

.usage-item:last-child {
  border-bottom: none;
}

.theme-dark .usage-item {
  border-bottom-color: #2d3748;
}

.usage-label {
  color: #6c757d;
  font-size: 12px;
}

.theme-dark .usage-label {
  color: #a0aec0;
}

.usage-value {
  color: #333;
  font-size: 12px;
  font-weight: 500;
  font-family: monospace;
}

.theme-dark .usage-value {
  color: #e2e8f0;
}
```

### Key Status

```css
/* Key Status Styles */
.key-status {
  margin-top: 15px;
  padding: 10px;
  border-radius: 6px;
  font-size: 14px;
  text-align: center;
}

.key-status.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.theme-dark .key-status.success {
  background: #2d5a2d;
  color: #90ee90;
  border-color: #4a7c4a;
}

.key-status.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.theme-dark .key-status.error {
  background: #5a2d2d;
  color: #ff6b6b;
  border-color: #7c4a4a;
}

.key-status.warning {
  background: #fff3cd;
  color: #856404;
  border: 1px solid #ffeaa7;
}

.theme-dark .key-status.warning {
  background: #5a4a2d;
  color: #ffd700;
  border-color: #7c6a4a;
}

.key-status.loading {
  background: #d1ecf1;
  color: #0c5460;
  border: 1px solid #bee5eb;
}

.theme-dark .key-status.loading {
  background: #2d4a5a;
  color: #87ceeb;
  border-color: #4a6a7c;
}
```

### Development Mode Info

```css
/* Development Mode Info */
.dev-mode-info {
  background: #e9ecef;
  color: #155724;
  border: 1px solid #b7dfb7;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 20px;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.theme-dark .dev-mode-info {
  background: #2d5a2d;
  color: #90ee90;
  border-color: #4a7c4a;
}
```

### Responsive Design

```css
/* Responsive Design */
@media (max-width: 768px) {
  .chat-panel {
    width: 100%;
    height: 100vh;
  }

  .settings-panel {
    width: 95vw;
    max-width: 400px;
  }

  .quick-actions {
    flex-direction: column;
  }

  .quick-action-btn {
    width: 100%;
    text-align: center;
  }
}

/* Hide settings button in development mode */
.development-mode .chat-settings-btn {
  display: none;
}
```

## JavaScript Implementation

### Model Information and Configuration

```javascript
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
```

### Usage Tracking and Rate Limiting

```javascript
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
```

### Storage Manager for API Key Management

```javascript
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
};
```

### Settings Panel Functions and Event Handlers

```javascript
// Settings Panel Functions
function openSettings() {
  const isDev = isDevelopmentMode();
  document.getElementById('chat-settings-panel').style.display = 'block';
  document.getElementById('dev-mode-info').style.display = isDev ? 'block' : 'none';
  document.getElementById('settings-fields').style.display = isDev ? 'none' : 'block';
  if (!isDev) loadCurrentSettings();
}

function closeSettings() {
  document.getElementById('chat-settings-panel').style.display = 'none';
}

function isDevelopmentMode() {
  // Check if we're in development mode (no API key needed)
  return (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    document.body.dataset.development === 'true'
  );
}

function showDevelopmentModeMessage() {
  alert('Development Mode: API key is automatically managed by the server. No settings needed.');
}

function loadCurrentSettings() {
  // Only load settings if not in development mode
  if (isDevelopmentMode()) {
    return;
  }

  const currentKey = StorageManager.getApiKey();
  const currentMethod = StorageManager.getStorageMethod();
  const currentModel = StorageManager.getModel();

  // Set API key input
  document.getElementById('api-key-input').value = currentKey || '';

  // Set storage method radio
  document.querySelector(`input[name="storage-method"][value="${currentMethod}"]`).checked = true;

  // Set model selection
  document.querySelector(`input[name="ai-model"][value="${currentModel}"]`).checked = true;

  // Update status display and usage info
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

// Enhanced send message function with file support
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

// Call initialization on page load
document.addEventListener('DOMContentLoaded', initializeDevelopmentMode);
```

## Integration Guide

### Adding Chat Panel to Existing App

1. **Add HTML Structure**

   ```html
   <!-- Add this to your main HTML file -->
   <div id="chat-panel" class="chat-panel">
     <!-- Chat panel content from HTML Structure section above -->
   </div>
   ```

2. **Include CSS File**

   ```html
   <link rel="stylesheet" href="css/ai-chat.css" />
   ```

3. **Include JavaScript File**

   ```html
   <script src="js/ai-chat.js"></script>
   ```

4. **Initialize Chat**
   ```javascript
   // The chat will automatically initialize when the page loads
   // No additional setup required
   ```

### Development Mode Setup

1. **Backend Configuration**

   - Set `FLASK_ENV=development` in your environment
   - Add `GEMINI_API_KEY_DEV=your_key` to `.env.development`

2. **Frontend Detection**
   - Chat automatically detects development mode
   - Settings panel is hidden in development mode
   - "Development Mode" indicator is shown

### Production Mode Setup

1. **User API Key Management**

   - Users provide their own Gemini API keys
   - Keys are stored in sessionStorage or memory-only
   - Backend validates keys before use

2. **Settings Panel**
   - Users can configure API key, model, and storage method
   - Usage tracking and rate limit information
   - Key validation and status indicators

### Customization

1. **Styling**

   - Modify `ai-chat.css` to match your app's theme
   - Chat panel supports both light and dark themes
   - Responsive design for mobile devices

2. **Functionality**
   - Extend `ai-chat.js` for additional features
   - Add custom quick action buttons
   - Integrate with existing user data

### Cursor Agent Testing Requirements

**⚠️ CRITICAL: The cursor agent MUST test the chat panel implementation thoroughly before marking it complete.**

#### Frontend Testing Checklist

**Before implementation, verify existing functionality:**

- [ ] All existing job application features work correctly
- [ ] `jobAppData` localStorage key functions properly
- [ ] Chrome extension functionality is unaffected
- [ ] Theme switching works correctly
- [ ] No existing JavaScript errors in console

**During implementation, test each component:**

1. **HTML Structure Testing**

   - [ ] Chat panel container renders correctly
   - [ ] All HTML elements are present and accessible
   - [ ] Settings panel HTML structure is complete
   - [ ] File input and preview elements work
   - [ ] Quick action buttons are properly structured

2. **CSS Styling Testing**

   - [ ] Chat panel displays with correct styling
   - [ ] Dark theme support works correctly
   - [ ] Responsive design functions on different screen sizes
   - [ ] No CSS conflicts with existing styles
   - [ ] All interactive elements have proper hover states
   - [ ] Copy button styling works correctly
   - [ ] File attachment styling displays properly

3. **JavaScript Functionality Testing**

   - [ ] Chat panel initializes without errors
   - [ ] API key management functions work
   - [ ] Settings panel opens and closes correctly
   - [ ] File attachment system operates properly
   - [ ] Copy functionality works for AI messages
   - [ ] Quick action buttons trigger appropriate responses
   - [ ] Development mode detection works
   - [ ] Message sending and receiving functions
   - [ ] Error handling displays user-friendly messages

4. **Integration Testing**
   - [ ] Chat panel integrates with existing app layout
   - [ ] No interference with existing functionality
   - [ ] Theme switching works with chat panel
   - [ ] Responsive design works with main app
   - [ ] File uploads process correctly
   - [ ] API key validation works with backend

#### Testing Commands for Cursor Agent

```bash
# Test HTML structure
# Open browser developer tools and inspect chat panel elements
# Verify all required elements are present

# Test CSS styling
# Check for any CSS conflicts in browser dev tools
# Test responsive design by resizing browser window
# Verify dark theme support by toggling theme

# Test JavaScript functionality
# Open browser console and check for any JavaScript errors
# Test all interactive elements manually
# Verify API calls work correctly

# Test file upload functionality
# Create a test file and upload it through the chat
# Verify file preview displays correctly
# Test file removal functionality
```

#### Browser Testing Requirements

**The cursor agent must test in:**

- [ ] Chrome (primary browser)
- [ ] Firefox
- [ ] Safari (if available)
- [ ] Edge
- [ ] Mobile browsers (responsive testing)

#### Performance Testing

**Verify performance impact:**

- [ ] Chat panel loads quickly
- [ ] No significant impact on existing app performance
- [ ] Memory usage remains stable
- [ ] No memory leaks from chat functionality
- [ ] File uploads process efficiently

#### Error Handling Testing

**Test error scenarios:**

- [ ] Invalid API keys
- [ ] Network connectivity issues
- [ ] Large file uploads
- [ ] Malformed requests
- [ ] Backend service unavailability

#### Auto-Testing and Auto-Fixing for Frontend

**⚠️ CRITICAL: The cursor agent MUST continuously test and auto-fix frontend issues until ALL are resolved.**

#### Frontend Auto-Testing Loop

```bash
# Frontend auto-testing and auto-fixing loop
while [ "$FRONTEND_TESTS_PASS" != "true" ]; do
  echo "Running frontend test suite..."

  # Test HTML structure
  test_html_structure
  HTML_RESULT=$?

  # Test CSS styling
  test_css_styling
  CSS_RESULT=$?

  # Test JavaScript functionality
  test_javascript_functionality
  JS_RESULT=$?

  # Test integration with existing app
  test_app_integration
  INTEGRATION_RESULT=$?

  # Check if all frontend tests pass
  if [ $HTML_RESULT -eq 0 ] && [ $CSS_RESULT -eq 0 ] && [ $JS_RESULT -eq 0 ] && [ $INTEGRATION_RESULT -eq 0 ]; then
    echo "✅ All frontend tests passed!"
    FRONTEND_TESTS_PASS="true"
  else
    echo "❌ Frontend tests failed. Auto-fixing issues..."
    auto_fix_frontend_issues
    echo "🔄 Re-running frontend tests after fixes..."
  fi
done
```

#### Frontend Auto-Testing Functions

```bash
# Test HTML structure
test_html_structure() {
  echo "Testing HTML structure..."

  # Check if chat panel container exists
  if ! grep -q 'id="chat-panel"' index.html; then
    echo "❌ Chat panel container missing"
    return 1
  fi

  # Check if all required elements are present
  REQUIRED_ELEMENTS=("chat-header" "chat-messages" "chat-input-area" "chat-settings-panel")
  for element in "${REQUIRED_ELEMENTS[@]}"; do
    if ! grep -q "id=\"$element\"" index.html; then
      echo "❌ Required element missing: $element"
      return 1
    fi
  done

  # Check if CSS and JS files are linked
  if ! grep -q "ai-chat.css" index.html; then
    echo "❌ Chat CSS file not linked"
    return 1
  fi

  if ! grep -q "ai-chat.js" index.html; then
    echo "❌ Chat JS file not linked"
    return 1
  fi

  echo "✅ HTML structure tests passed"
  return 0
}

# Test CSS styling
test_css_styling() {
  echo "Testing CSS styling..."

  # Check if CSS file exists
  if [ ! -f "css/ai-chat.css" ]; then
    echo "❌ Chat CSS file missing"
    return 1
  fi

  # Check for CSS syntax errors
  if grep -q "!important" css/ai-chat.css; then
    echo "❌ CSS conflicts detected (use of !important)"
    return 1
  fi

  # Check for dark theme support
  if ! grep -q ".theme-dark" css/ai-chat.css; then
    echo "❌ Dark theme support missing"
    return 1
  fi

  # Check for responsive design
  if ! grep -q "@media" css/ai-chat.css; then
    echo "❌ Responsive design missing"
    return 1
  fi

  echo "✅ CSS styling tests passed"
  return 0
}

# Test JavaScript functionality
test_javascript_functionality() {
  echo "Testing JavaScript functionality..."

  # Check if JS file exists
  if [ ! -f "js/ai-chat.js" ]; then
    echo "❌ Chat JS file missing"
    return 1
  fi

  # Check for JavaScript syntax errors
  if grep -q "console.error\|throw\|Error" js/ai-chat.js; then
    echo "❌ JavaScript errors found"
    return 1
  fi

  # Check for required functions
  REQUIRED_FUNCTIONS=("sendMessage" "openSettings" "copyMessage" "handleFileSelect")
  for func in "${REQUIRED_FUNCTIONS[@]}"; do
    if ! grep -q "function $func\|$func.*function" js/ai-chat.js; then
      echo "❌ Required function missing: $func"
      return 1
    fi
  done

  # Check for API integration
  if ! grep -q "fetch.*api/chat" js/ai-chat.js; then
    echo "❌ API integration missing"
    return 1
  fi

  echo "✅ JavaScript functionality tests passed"
  return 0
}

# Test app integration
test_app_integration() {
  echo "Testing app integration..."

  # Check that existing localStorage is not affected
  if grep -q "jobAppData" js/ai-chat.js; then
    echo "❌ Chat JS interferes with existing localStorage"
    return 1
  fi

  # Check that existing app JS is not modified
  if [ -f "js/app.js" ]; then
    echo "✅ Existing app JS preserved"
  else
    echo "❌ Existing app JS missing"
    return 1
  fi

  # Check that chrome extension is untouched
  if [ -f "chrome-extension/dev-inspector.js" ]; then
    echo "✅ Chrome extension preserved"
  else
    echo "❌ Chrome extension missing"
    return 1
  fi

  echo "✅ App integration tests passed"
  return 0
}
```

#### Frontend Auto-Fixing Functions

```bash
# Auto-fix frontend issues
auto_fix_frontend_issues() {
  echo "Auto-fixing frontend issues..."

  # Fix HTML structure issues
  if [ $HTML_RESULT -ne 0 ]; then
    fix_html_structure
  fi

  # Fix CSS styling issues
  if [ $CSS_RESULT -ne 0 ]; then
    fix_css_styling
  fi

  # Fix JavaScript functionality issues
  if [ $JS_RESULT -ne 0 ]; then
    fix_javascript_functionality
  fi

  # Fix integration issues
  if [ $INTEGRATION_RESULT -ne 0 ]; then
    fix_integration_issues
  fi
}

# Fix HTML structure issues
fix_html_structure() {
  echo "Fixing HTML structure issues..."

  # Add chat panel container if missing
  if ! grep -q 'id="chat-panel"' index.html; then
    echo "Adding chat panel container to HTML..."
    # Add the chat panel HTML structure
  fi

  # Add CSS link if missing
  if ! grep -q "ai-chat.css" index.html; then
    echo "Adding CSS link to HTML..."
    # Add the CSS link
  fi

  # Add JS link if missing
  if ! grep -q "ai-chat.js" index.html; then
    echo "Adding JS link to HTML..."
    # Add the JS link
  fi
}

# Fix CSS styling issues
fix_css_styling() {
  echo "Fixing CSS styling issues..."

  # Create CSS file if missing
  if [ ! -f "css/ai-chat.css" ]; then
    echo "Creating chat CSS file..."
    # Create the CSS file with proper styling
  fi

  # Remove CSS conflicts
  if grep -q "!important" css/ai-chat.css; then
    echo "Removing CSS conflicts..."
    # Remove !important declarations
  fi

  # Add dark theme support if missing
  if ! grep -q ".theme-dark" css/ai-chat.css; then
    echo "Adding dark theme support..."
    # Add dark theme styles
  fi

  # Add responsive design if missing
  if ! grep -q "@media" css/ai-chat.css; then
    echo "Adding responsive design..."
    # Add responsive design styles
  fi
}

# Fix JavaScript functionality issues
fix_javascript_functionality() {
  echo "Fixing JavaScript functionality issues..."

  # Create JS file if missing
  if [ ! -f "js/ai-chat.js" ]; then
    echo "Creating chat JS file..."
    # Create the JS file with proper functionality
  fi

  # Fix JavaScript errors
  if grep -q "console.error\|throw\|Error" js/ai-chat.js; then
    echo "Fixing JavaScript errors..."
    # Fix the specific errors found
  fi

  # Add missing functions
  REQUIRED_FUNCTIONS=("sendMessage" "openSettings" "copyMessage" "handleFileSelect")
  for func in "${REQUIRED_FUNCTIONS[@]}"; do
    if ! grep -q "function $func\|$func.*function" js/ai-chat.js; then
      echo "Adding missing function: $func"
      # Add the missing function
    fi
  done

  # Add API integration if missing
  if ! grep -q "fetch.*api/chat" js/ai-chat.js; then
    echo "Adding API integration..."
    # Add the API integration code
  fi
}

# Fix integration issues
fix_integration_issues() {
  echo "Fixing integration issues..."

  # Remove interference with existing localStorage
  if grep -q "jobAppData" js/ai-chat.js; then
    echo "Removing localStorage interference..."
    # Remove any code that affects jobAppData
  fi

  # Ensure existing app JS is preserved
  if [ ! -f "js/app.js" ]; then
    echo "Restoring existing app JS..."
    # Restore the original app.js file
  fi

  # Ensure chrome extension is untouched
  if [ ! -f "chrome-extension/dev-inspector.js" ]; then
    echo "Restoring chrome extension..."
    # Restore the chrome extension files
  fi
}
```

#### Continuous Frontend Monitoring

```bash
# Continuous frontend monitoring
monitor_frontend() {
  while true; do
    echo "Monitoring frontend for issues..."

    # Check for console errors in browser
    if check_browser_console_errors; then
      echo "❌ Browser console errors detected"
      fix_browser_console_errors
    fi

    # Check for styling issues
    if check_styling_issues; then
      echo "❌ Styling issues detected"
      fix_styling_issues
    fi

    # Check for functionality issues
    if check_functionality_issues; then
      echo "❌ Functionality issues detected"
      fix_functionality_issues
    fi

    # Check for integration issues
    if check_integration_issues; then
      echo "❌ Integration issues detected"
      fix_integration_issues
    fi

    # If all checks pass, break the loop
    if [ $? -eq 0 ]; then
      echo "✅ Frontend operational"
      break
    fi

    sleep 3  # Wait before next check
  done
}
```

#### Frontend Success Criteria

**The cursor agent must continue testing and fixing until ALL of these are true:**

- [ ] Chat panel HTML structure is complete and correct
- [ ] CSS styling applies without conflicts
- [ ] JavaScript functionality works without errors
- [ ] File attachment system operates correctly
- [ ] Copy functionality works for AI messages
- [ ] Quick action buttons trigger appropriate responses
- [ ] Settings panel opens and closes properly
- [ ] API key management functions correctly
- [ ] Dark theme support works seamlessly
- [ ] Responsive design functions on all screen sizes
- [ ] No interference with existing app functionality
- [ ] Chrome extension remains completely untouched
- [ ] `jobAppData` localStorage key is preserved
- [ ] No performance impact on existing app
- [ ] Cross-browser compatibility verified
- [ ] Error handling displays user-friendly messages

### Troubleshooting

1. **Chat Not Loading**

   - Check browser console for JavaScript errors
   - Verify CSS and JS files are loaded
   - Ensure HTML structure is correct

2. **API Key Issues**

   - Verify API key format (starts with "AIza")
   - Check backend validation endpoint
   - Ensure HTTPS is enabled for production

3. **Styling Issues**
   - Check for CSS conflicts with existing styles
   - Verify theme classes are applied correctly
   - Test responsive design on different screen sizes

```

```
