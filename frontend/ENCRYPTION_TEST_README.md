# Encryption Test Page

## Overview

This is a dedicated test page for testing the encryption functionality of the Job Application Assistant. It provides a clean, isolated environment for testing API key encryption without affecting the main application.

## Access

**URL**: `http://localhost:5000/frontend/encryption-test.html`

## Features

### 🔐 Encryption Service Status

- Real-time status indicator
- Service initialization monitoring
- Detailed service information

### 🛡️ Basic Encryption Tests

- **Test Encryption**: Basic encryption/decryption functionality
- **Test Multiple Keys**: Test with various API key formats
- **Show Details**: Display encryption service configuration

### 🔄 Two-Way Encryption Tests

- **Test Two-Way**: Complete frontend ↔ backend encryption flow
- Tests encrypted development key retrieval
- Validates decryption of backend-encrypted keys

### 💾 Encrypted Storage Tests

- **Test Storage**: Store and retrieve encrypted API keys
- Tests both sessionStorage and memory storage
- Validates encryption/decryption of stored keys
- **Clear Test Data**: Remove test data from sessionStorage

### 📊 Console Output

- Real-time test results display
- Timestamped log entries
- Error highlighting
- Clear console functionality

## Test Functions

### Available in Browser Console

```javascript
// Basic encryption tests
testEncryptionInApp();
testMultipleKeys();
showEncryptionDetails();

// Two-way encryption tests
testTwoWayEncryption();

// Storage tests
testEncryptedStorage();
clearTestData();

// Utility functions
clearConsole();
```

## Security Features Tested

### ✅ API Key Encryption

- Frontend encryption before storage
- Backend encryption for transmission
- Automatic decryption when needed

### ✅ Secure Storage

- Encrypted sessionStorage
- Encrypted memory storage
- No clear text storage

### ✅ Network Security

- Encrypted API key transmission
- Backend encrypted key retrieval
- Secure development key handling

## Test Scenarios

### 1. Basic Encryption

```javascript
// Test basic encryption/decryption
testEncryptionInApp();
```

### 2. Two-Way Communication

```javascript
// Test frontend ↔ backend encryption
testTwoWayEncryption();
```

### 3. Encrypted Storage

```javascript
// Test storing/retrieving encrypted keys
testEncryptedStorage();
```

### 4. Development Mode

```javascript
// Test encrypted development key
testTwoWayEncryption();
```

## Expected Results

### ✅ Successful Tests

- Encryption service initializes
- API keys encrypt/decrypt correctly
- Backend encrypted keys decrypt properly
- Storage encryption works in both modes
- Network transmission is encrypted

### ❌ Failed Tests

- Encryption service fails to initialize
- Decryption fails (wrong key/corruption)
- Storage fails to encrypt/decrypt
- Network transmission in clear text

## Troubleshooting

### Common Issues

1. **Encryption Service Not Initializing**

   - Check if backend server is running
   - Verify `/api/chat/encryption-key` endpoint is accessible
   - Check browser console for errors

2. **Decryption Failures**

   - Verify encryption key consistency
   - Check for data corruption in storage
   - Ensure same encryption service instance
   - Ensure backend and frontend are using compatible encryption logic

3. **Storage Issues**

   - Clear test data and retry
   - Check browser storage permissions
   - Verify encryption service availability

4. **Context/Drag-and-Drop Issues**
   - For issues with context sharing or drag-and-drop, see [docs/ai-context.md](docs/ai-context.md) and [docs/DRAG_AND_DROP.md](docs/DRAG_AND_DROP.md)

### Debug Commands

```javascript
// Check encryption service status
showEncryptionDetails();

// Clear all test data
clearTestData();

// View detailed console output
// (Already captured in the page)
```

## Integration with Main App

The encryption functionality tested here is the same used in the main application:

- **Encryption Service**: `frontend/js/encryption.js`
- **Storage Manager**: Integrated in `frontend/js/ai-chat.js`
- **Backend Endpoints**: Same as main app
- **Security Level**: Production-ready encryption

## Notes

- This test page is isolated from the main application
- Test data is stored separately from main app data
- All tests are non-destructive to main app functionality
- Console output is captured and displayed on the page
- Real-time status indicators show test progress
