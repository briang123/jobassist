# User-Defined AI Models Strategy

## Overview

This document outlines the strategy for allowing users to add their own AI models to the job application assistant. The system is designed to be provider-agnostic and extensible, supporting multiple AI providers while maintaining a unified interface.

## Current Architecture

### Backend Provider System

**Provider Abstraction Layer:**

- `AIProvider` abstract base class defines the interface for all AI providers
- Concrete implementations: `GoogleGeminiProvider`, `OpenAIProvider`, `AnthropicProvider`
- `AIProviderService` manages multiple providers and routes requests appropriately

**Key Features:**

- Unified API for all providers (send_message, validate_api_key)
- Provider-specific error handling and rate limiting
- Consistent system prompts across all providers
- Context-aware message formatting

### Frontend Model Management

**Dynamic Model Configuration:**

- `MODEL_INFO` object stores model metadata (name, provider, capabilities)
- `PROVIDER_INFO` object stores provider-specific information
- `CustomModelsManager` handles user-defined models

**User Interface:**

- Modal dialog for adding custom models
- Provider selection with API key format guidance
- Model validation and error handling
- Persistent storage in localStorage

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
    description: 'Custom implementation',
    apiKeyFormat: 'sk-...',
    url: 'https://platform.openai.com/api-keys'
  }
}
```

### 3. API Key Management

**Security Features:**

- Client-side encryption for API keys
- Provider-specific key validation
- Rate limit detection and handling
- Development mode fallback

**Key Validation:**

- Real-time API key testing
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

- Client-side encryption before transmission
- Server-side decryption only when needed
- No persistent storage of plain-text keys
- Development mode fallback for testing

### Provider Validation

- Real-time API key testing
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
