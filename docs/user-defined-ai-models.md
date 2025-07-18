# User-Defined AI Models Strategy

## Overview

This document outlines the strategy for allowing users to add their own AI models to the job application assistant. The system is designed to be provider-agnostic and extensible, supporting multiple AI providers while maintaining a unified interface.

## Current Architecture Analysis

### Current Encryption Flow

**Current Implementation (What Actually Happens):**

1. **User enters API key in plain text** in the UI
2. **Frontend encrypts the API key** using `window.EncryptionService.encryptApiKey()`
   - Frontend gets public key from backend via `/api/chat/encryption-key`
   - Uses AES-GCM encryption before sending to backend
3. **Frontend sends encrypted key to backend** in API requests
4. **Backend decrypts** using `encryption_service.decrypt()`
5. **Frontend stores encrypted key** in sessionStorage/memory
6. **Backend uses decrypted key** for API calls but doesn't store it

**Current Code Flow:**

```javascript
// Frontend (ai-chat.js)
const encryptedKey = await window.EncryptionService.encryptApiKey(key);
sessionStorage.setItem('gemini_api_key', encryptedKey);
```

```python
# Backend (ai_chat_routes.py)
encrypted_api_key = data.get('encrypted_api_key')
user_api_key = encryption_service.decrypt(encrypted_api_key)
# Use user_api_key for API calls, but don't store it
```

### Proposed Enhanced Flow for User-Defined Models

**New Implementation (More Secure):**

1. **User enters API key in plain text** in the UI
2. **Frontend sends plain text key** to backend for validation
3. **Backend validates API key** against provider endpoint
4. **Backend encrypts the API key** using `encryption_secret.key`
5. **Backend returns encrypted key** as response
6. **Frontend saves encrypted key** to sessionStorage/memory
7. **Backend stores encrypted key** in database/file for persistence

**Benefits of New Approach:**

- Backend controls the encryption process
- Frontend never sees the encryption key
- Backend can validate API keys before encrypting
- More secure than current client-side encryption

## User Journey: Adding Custom Providers & Models

### Complete User Experience Flow

#### **Step 1: User Accesses Settings Panel**

- User clicks settings button in chat window
- Settings panel opens with tabbed interface
- Three main tabs: **AI Models**, **Context**, **Providers**

#### **Step 2: User Navigates to Providers Tab**

- User clicks on "Providers" tab in settings panel
- Shows current active providers and their models
- Displays "Add New Provider" button

#### **Step 3: Provider Selection**

- User clicks "Add New Provider" button
- Settings panel expands to show provider selection interface
- Shows list of supported providers with descriptions:
  - **OpenAI**: GPT-4, GPT-3.5-turbo, etc.
  - **Anthropic**: Claude-3-Sonnet, Claude-3-Haiku, etc.
  - **Google Gemini**: Gemini Pro, Gemini Flash, etc.

#### **Step 4: Provider-Specific Information**

- User selects provider (e.g., "OpenAI")
- Panel shows provider-specific information:
  - API key format: `sk-...` (starts with "sk-")
  - Documentation link: `https://platform.openai.com/api-keys`
  - Supported models: GPT-4, GPT-3.5-turbo, etc.
  - Rate limits and pricing information

#### **Step 5: API Key Entry & Validation**

- User enters API key in plain text input field
- Real-time format validation as they type:
  - Shows green checkmark when format is correct
  - Shows red X if format is invalid
  - Provider-specific format guidance

#### **Step 6: Backend Validation Process**

```python
# Backend endpoint for API key validation
@ai_chat_bp.route('/validate-provider-key', methods=['POST'])
def validate_provider_key():
    provider = request.json.get('provider')
    plain_key = request.json.get('api_key')

    # Validate against actual provider endpoint
    validation_result = validate_api_key_with_provider(provider, plain_key)

    if validation_result['valid']:
        # Encrypt the key using backend secret
        encrypted_key = encryption_service.encrypt(plain_key)
        return jsonify({
            'valid': True,
            'encrypted_key': encrypted_key,
            'message': 'API key is valid!'
        })
    else:
        return jsonify({
            'valid': False,
            'message': validation_result['error']
        })
```

#### **Step 7: Model Selection**

- After successful validation, user sees available models for that provider
- Checkbox list of available models with descriptions:
  - Model name and description
  - Token limits and pricing
  - Performance characteristics
- User can select multiple models to enable

#### **Step 8: Storage & Confirmation**

- User clicks "Save Provider"
- Backend stores encrypted API key and selected models
- Frontend saves encrypted key to sessionStorage
- Settings panel updates to show new provider
- New models appear in AI Models tab dropdown

### Settings Panel Tab Layout

#### **AI Models Tab**

- **Model Selection**: Radio buttons for available models
- **Usage Information**: Daily/monthly usage tracking
- **Model Details**: Token limits, pricing, performance info
- **Model Comparison**: Side-by-side model capabilities

#### **Context Tab**

- **Object Tree**: Hierarchical view of job application data
- **Preview**: Real-time preview of context data
- **Selection Controls**: Checkboxes to include/exclude data
- **Context Builder**: Tools to customize context structure

#### **Providers Tab**

- **API Key Management**: All provider API keys (masked in dev mode)
- **Active Providers**: List of configured providers with status
- **Add New Provider**: Button to add additional providers
- **Provider Management**: Edit, remove, test connection options
- **Provider Details**: Model count, last used, usage stats
- **Key Status**: Validation status and last tested timestamps

### Settings Panel UI Updates

#### **Before Adding Custom Providers:**

```
[AI Models] [Context] [Providers]

AI Models Tab:
Model: ☑ Gemini 1.5 Flash (Default)
       ☐ Gemini 1.5 Pro
       ☐ Gemini 1.0 Pro

Usage: 45 requests today

Providers Tab:
API Keys:
🔑 Google Gemini: •••••••••••••••• [Test] [Clear]
Status: ✅ Valid (tested 2 min ago)

[Add New Provider]
```

#### **After Adding Custom Providers:**

```
[AI Models] [Context] [Providers]

AI Models Tab:
Model: ☑ Gemini 1.5 Flash (Default)
       ☐ Gemini 1.5 Pro
       ☐ Gemini 1.0 Pro
       ☑ GPT-4 (OpenAI)
       ☐ GPT-3.5-turbo (OpenAI)
       ☐ Claude-3-Sonnet (Anthropic)

Usage: 45 requests today

Providers Tab:
API Keys:
🔑 Google Gemini: •••••••••••••••• [Test] [Clear]
Status: ✅ Valid (tested 2 min ago)

🔑 OpenAI: •••••••••••••••• [Test] [Clear]
Status: ✅ Valid (tested 5 min ago)

🔑 Anthropic: •••••••••••••••• [Test] [Clear]
Status: ⚠️ Rate Limited (tested 1 hour ago)

Active Providers:
✅ Google Gemini (3 models) - Last used: 2 min ago
✅ OpenAI (2 models) - Last used: 5 min ago
✅ Anthropic (1 model) - Last used: Never

[Add New Provider]
```

### Provider Management Interface

#### **Provider List in Providers Tab:**

```
API Keys:
┌─────────────┬─────────────────┬─────────────────┬─────────────┐
│ Provider    │ API Key         │ Status          │ Last Tested │
├─────────────┼─────────────────┼─────────────────┼─────────────┤
│ Google      │ ••••••••••••••••│ ✅ Valid        │ 2 min ago   │
│ OpenAI      │ ••••••••••••••••│ ✅ Valid        │ 5 min ago   │
│ Anthropic   │ ••••••••••••••••│ ⚠️ Rate Limited │ 1 hour ago  │
└─────────────┴─────────────────┴─────────────────┴─────────────┘

[Test All Keys] [Clear All Keys] [Add New Provider]

Active Providers:
┌─────────────────┬─────────────┬─────────────────┬─────────────┐
│ Provider        │ Models      │ Status          │ Last Used   │
├─────────────────┼─────────────┼─────────────────┼─────────────┤
│ Google Gemini   │ 3 models    │ ✅ Active       │ 2 min ago   │
│ OpenAI          │ 2 models    │ ✅ Active       │ 5 min ago   │
│ Anthropic       │ 1 model     │ ⚠️ Rate Limited │ Never       │
└─────────────────┴─────────────┴─────────────────┴─────────────┘

[Test All Connections] [Manage Keys]
```

#### **Provider Details View:**

```
Provider: OpenAI
API Key: •••••••••••••••• [Show] [Test] [Clear]
Status: ✅ Valid (tested 5 min ago)
Models: GPT-4, GPT-3.5-turbo
Usage: 23 requests this month ($12.50)
Last Used: 5 minutes ago

Actions:
[Test Connection] [Edit Models] [Remove Provider]
```

### API Key Management in Providers Tab

#### **Key Display Format:**

- **Masked Keys**: All API keys shown as `••••••••••••••••`
- **Show/Hide Toggle**: Button to temporarily reveal key
- **Status Indicators**: ✅ Valid, ⚠️ Rate Limited, ❌ Invalid
- **Last Tested**: Timestamp of last validation

#### **Key Actions:**

- **Test Key**: Validate against provider endpoint
- **Clear Key**: Remove from session storage
- **Show Key**: Temporarily reveal for copying
- **Add Key**: For new providers

#### **Development Mode:**

- **Dev Keys**: Show masked development API keys
- **Key Source**: Indicate if using dev key or user key
- **Override Options**: Allow switching between dev and user keys

### Error Handling & User Feedback

#### **API Key Validation Errors:**

```
❌ API Key Invalid
The key "sk-invalid123" was rejected by OpenAI.
Please check your API key and try again.
[Get API Key] [Try Again]
```

#### **Rate Limit Errors:**

```
⚠️ API Key Valid but Rate Limited
Your OpenAI account has hit its rate limit.
You can still use other providers.
[Switch to Gemini] [Try Again Later]
```

#### **Network Errors:**

```
❌ Connection Failed
Unable to reach OpenAI servers.
Please check your internet connection.
[Retry] [Use Different Provider]
```

### Security Considerations

#### **API Key Display:**

- All keys masked by default in Providers tab
- Show/Hide toggle for temporary access
- Clear visual indicators for key status
- Separate from model selection for better organization

#### **Key Validation:**

- Real-time testing against provider endpoints
- Status tracking with timestamps
- Rate limit detection and warnings
- Graceful error handling for invalid keys

#### **Clear Text Input Security:**

- API keys only shown during initial setup
- Never stored or logged in plain text
- Immediately encrypted by backend
- User warning: "This key will be encrypted and stored securely"

#### **Validation Flow:**

1. **Format validation** (client-side)
2. **API validation** (server-side against actual provider)
3. **Encryption and storage** (server-side)
4. **Confirmation to user**

#### **Provider Restrictions:**

- Whitelist of approved providers only
- No custom URLs allowed initially
- Each provider has predefined model list
- Rate limiting and monitoring per provider

## Backend Provider System

**Provider Abstraction Layer:**

- `AIProvider` abstract base class defines the interface for all AI providers
- Concrete implementations: `GoogleGeminiProvider`, `OpenAIProvider`, `AnthropicProvider`
- `AIProviderService` manages multiple providers and routes requests appropriately

**Key Features:**

- Unified API for all providers (send_message, validate_api_key)
- Provider-specific error handling and rate limiting
- Consistent system prompts across all providers
- Context-aware message formatting

## Frontend Model Management

**Dynamic Model Configuration:**

- `MODEL_INFO` object stores model metadata (name, provider, capabilities)
- `PROVIDER_INFO` object stores provider-specific information
- `CustomModelsManager` handles user-defined models

**User Interface:**

- Modal dialog for adding custom models
- Provider selection with API key format guidance
- Model validation and error handling
- Persistent storage in sessionStorage

## Implementation Strategy

### 1. Provider Support

**Currently Supported:**

- **Google Gemini**: Native support via google-genai library
- **OpenAI**: REST API integration with chat completions
- **Anthropic Claude**: REST API integration with messages endpoint

**Future Extensions:**

- **Azure OpenAI**: Custom endpoint configuration
- **Cohere**: Alternative language model provider
- **Local Models**: Self-hosted model support (Ollama, etc.)

### 2. Model Configuration

**Built-in Models:**

```javascript
{
  'gemini-1.5-flash': {
    name: 'Gemini 1.5 Flash',
    provider: 'google',
    default: true,
    description: 'Fastest, 1M tokens, best for general use',
    // ... other properties
  }
}
```

**User-Defined Models:**

```javascript
{
  'custom-gpt4': {
    name: 'Custom GPT-4',
    provider: 'openai',
    custom: true,
    description: 'Custom GPT-4 implementation',
    apiKeyFormat: 'sk-...',
    url: 'https://platform.openai.com/api-keys'
  }
}
```

### 3. API Key Management

**Security Features:**

- Backend-controlled encryption for API keys
- Provider-specific key validation
- Rate limit detection and handling
- Development mode fallback

**Key Validation:**

- Real-time API key testing against provider endpoints
- Provider-specific error messages
- Graceful fallback to development keys

### 4. User Experience

**Model Selection:**

- Radio button interface for model selection
- Provider badges and descriptions
- Usage tracking per model
- Custom model management

**Settings Interface:**

- Add/remove custom models
- Provider selection with guidance
- API key format validation
- Documentation links

## Technical Implementation

### Backend Changes

1. **Provider Service** (`ai_provider_service.py`):

   - Abstract base class for all providers
   - Concrete implementations for each provider
   - Unified error handling and retry logic

2. **Enhanced Chat Service** (`ai_chat_service.py`):

   - Provider-aware message sending
   - Model and provider parameter support
   - Backward compatibility with existing code

3. **Updated Routes** (`ai_chat_routes.py`):
   - Provider and model parameters in API calls
   - Enhanced validation endpoints
   - Provider information endpoints

### Frontend Changes

1. **Model Management** (`ai-chat.js`):

   - Dynamic model loading
   - Custom model UI components
   - Provider-aware API calls

2. **Settings Interface**:
   - Custom model modal dialog
   - Provider selection with guidance
   - Model validation and error handling

## Usage Examples

### Adding a Custom OpenAI Model

1. **User clicks "Add Custom Model"**
2. **Fills out the form:**

   - Model ID: `gpt-4-custom`
   - Model Name: `Custom GPT-4`
   - Provider: `OpenAI`
   - Description: `Custom GPT-4 implementation`
   - API Key Format: `sk-...`
   - Documentation URL: `https://platform.openai.com/api-keys`

3. **System adds the model to MODEL_INFO:**

```javascript
'gpt-4-custom': {
  name: 'Custom GPT-4',
  provider: 'openai',
  custom: true,
  description: 'Custom GPT-4 implementation',
  apiKeyFormat: 'sk-...',
  url: 'https://platform.openai.com/api-keys'
}
```

4. **User can now select and use the model**

### API Call Flow

1. **Frontend sends request:**

```javascript
{
  message: "Help me write a cover letter",
  model: "gpt-4-custom",
  provider: "openai",
  api_key: "sk-..."
}
```

2. **Backend routes to provider:**

```python
response = ai_service.send_message(
    message=message,
    model=model,
    provider=provider,
    api_key=api_key
)
```

3. **Provider service handles the request:**

```python
provider = provider_service.get_provider(provider)
return provider.send_message(message, api_key, model)
```

## Security Considerations

### API Key Protection

- Backend-controlled encryption using `encryption_secret.key`
- Server-side decryption only when needed
- No persistent storage of plain-text keys
- Development mode fallback for testing

### Provider Validation

- Real-time API key testing against actual provider endpoints
- Provider-specific error handling
- Rate limit detection and user feedback
- Graceful degradation on failures

### User Data Protection

- Context data encrypted in transit
- No logging of sensitive information
- Provider-agnostic data handling
- Secure storage practices

## Future Enhancements

### 1. Advanced Provider Support

- **Azure OpenAI**: Custom endpoint configuration
- **Cohere**: Alternative language models
- **Local Models**: Self-hosted model integration
- **Custom APIs**: User-defined API endpoints

### 2. Model Optimization

- **Model Comparison**: Side-by-side performance testing
- **Cost Tracking**: Usage-based cost estimation
- **Performance Metrics**: Response time and quality tracking
- **Auto-selection**: Smart model selection based on task

### 3. Enhanced UI

- **Model Marketplace**: Browse and install community models
- **Model Sharing**: Share custom model configurations
- **Template System**: Pre-configured model templates
- **Advanced Settings**: Fine-tune model parameters

### 4. Integration Features

- **Webhook Support**: Custom model webhook integration
- **Batch Processing**: Multiple model parallel processing
- **Model Chaining**: Sequential model processing
- **Custom Prompts**: Provider-specific prompt templates

## Migration Strategy

### Phase 1: Core Provider Support

- [x] Google Gemini provider
- [x] OpenAI provider
- [x] Anthropic provider
- [x] Basic custom model UI

### Phase 2: Enhanced Features

- [ ] Advanced provider support
- [ ] Model comparison tools
- [ ] Cost tracking
- [ ] Performance metrics

### Phase 3: Advanced Integration

- [ ] Model marketplace
- [ ] Custom API endpoints
- [ ] Local model support
- [ ] Advanced UI features

## Testing Strategy

### Unit Tests

- Provider-specific functionality
- API key validation
- Error handling scenarios
- Model configuration validation

### Integration Tests

- End-to-end message flow
- Provider switching
- Custom model management
- Error recovery

### User Acceptance Tests

- Model addition workflow
- Provider selection
- API key management
- Error message clarity

## Conclusion

The user-defined AI models feature provides a flexible, extensible foundation for supporting multiple AI providers while maintaining a consistent user experience. The provider abstraction layer allows for easy addition of new providers, while the frontend custom model management gives users control over their AI model selection.

The implementation prioritizes security, user experience, and extensibility, making it easy to add new providers and features in the future.
