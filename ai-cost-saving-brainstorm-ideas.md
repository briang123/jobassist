# AI Cost-Saving Brainstorming Ideas

## Table of Contents

1. [Current Implementation Analysis](#current-implementation-analysis)
2. [Gemini Free Tier Analysis](#gemini-free-tier-analysis)
3. [Optimization Strategies](#optimization-strategies)
4. [Implementation Roadmap](#implementation-roadmap)
5. [Technical Considerations](#technical-considerations)
6. [Cost Impact Analysis](#cost-impact-analysis)

---

## Current Implementation Analysis

### Current Token Usage Patterns

- **System Prompt**: ~1,200 tokens (job assistant context) - **SENT WITH EVERY REQUEST**
- **User Context**: Variable (shared application data can be large)
- **User Messages**: Variable length
- **Model Selection**: Currently manual (Gemini 1.5 Flash, Pro - DEPRECATED, should upgrade to 2.5 Flash/Pro)

### System Prompt Optimization Opportunities

The current implementation sends the full system prompt (~1,200 tokens) with every single request, which is a significant cost driver. This can be optimized in several ways.

---

## Gemini Free Tier Analysis

### Current Free Tier Models and Limits (as of July 2025)

Based on the [Gemini API documentation](https://ai.google.dev/gemini-api/docs/models), here are the available free tier models:

#### **Gemini 2.5 Flash** (Latest Model)

- **Model Code**: `gemini-2.5-flash`
- **Free Tier Limits**: 15 RPM, 1,500 requests/day
- **Token Limits**: 1M input tokens, 1M output tokens
- **Best For**: Cost efficiency, low latency, high volume tasks
- **Features**: Adaptive thinking, multimodal (audio, images, videos, text)

#### **Gemini 2.5 Pro** (Most Capable)

- **Model Code**: `gemini-2.5-pro`
- **Free Tier Limits**: 2 RPM, 50 requests/day
- **Token Limits**: 2M input tokens, 2M output tokens
- **Best For**: Complex reasoning, advanced coding, multimodal understanding
- **Features**: Enhanced thinking, maximum response accuracy

#### **Gemini 2.0 Flash** (Previous Generation)

- **Model Code**: `gemini-2.0-flash`
- **Free Tier Limits**: 15 RPM, 1,500 requests/day
- **Token Limits**: 1M input tokens, 1M output tokens
- **Best For**: Next generation features, speed, realtime streaming
- **Features**: Multimodal understanding, native tool use

#### **Gemini 1.5 Flash** (Legacy - Deprecated)

- **Model Code**: `gemini-1.5-flash`
- **Status**: **DEPRECATED** - Not recommended for new implementations
- **Free Tier Limits**: 15 RPM, 1,500 requests/day
- **Token Limits**: 1M input tokens, 1M output tokens

#### **Gemini 1.5 Pro** (Legacy)

- **Model Code**: `gemini-1.5-pro`
- **Status**: **DEPRECATED** - Not recommended for new implementations
- **Free Tier Limits**: 2 RPM, 50 requests/day
- **Token Limits**: 2M input tokens, 2M output tokens

### **Recommended Free Tier Models for 2025:**

1. **Gemini 2.5 Flash** - Best for most use cases (high volume, cost-efficient)
2. **Gemini 2.5 Pro** - Best for complex reasoning (limited to 50 requests/day)
3. **Gemini 2.0 Flash** - Good alternative to 2.5 Flash if needed

### **Models to Avoid:**

- **Gemini 1.5 Flash** - Deprecated
- **Gemini 1.5 Pro** - Deprecated
- **Gemini 1.0 Pro** - No longer available in current API

### Supported Optimizations for Free Tier

**✅ Fully Supported:**

- **System Prompt Optimization**: All strategies work (session caching, minimal prompts)
- **Context Toggle**: Full support for reducing context
- **Message Length Limits**: No restrictions
- **Token Tracking**: Can implement full tracking
- **Model Selection**: Can switch between all three models
- **Response Caching**: Full support for caching
- **Cost-Aware UI**: Can show usage vs limits

**⚠️ Limited by Free Tier:**

- **Rate Limiting**: 15 RPM for Flash models, 2 RPM for Pro models
- **Daily Limits**: 1,500/day for Flash, 50/day for Pro
- **Token Usage**: 1M/2M limits per request (not per day)
- **Model Availability**: Only 2.5 Flash, 2.5 Pro, 2.0 Flash are current (1.5 models deprecated)

---

## Optimization Strategies

### 1. System Prompt Optimization (HIGHEST PRIORITY)

**Impact**: 1,200 tokens saved per request (50-60% reduction)

#### Strategy A: Use Gemini's System Instructions

```python
# Instead of concatenating system prompt with user message
response = client.models.generate_content(
    model=self.model_name,
    contents=[{"parts": [{"text": full_prompt}]}]
)

# Use system instructions parameter (if supported)
response = client.models.generate_content(
    model=self.model_name,
    system_instruction=system_prompt,  # Only sent once per session
    contents=[{"parts": [{"text": user_message}]}]
)
```

#### Strategy B: Minimal System Prompt

```python
# Current: ~1,200 tokens
system_prompt = """
You're a helpful, human-sounding AI assistant built to support people through the ups and downs of their job search...
[1,200 words of instructions]
"""

# Optimized: ~200 tokens
system_prompt = """
You're a job search assistant. Help with resumes, cover letters, interviews, and career advice.
Use friendly, professional tone. Be supportive and practical.
"""
```

#### Strategy C: Session-Based Caching

```python
# Only send system prompt on first request of a session
if not session.get('system_prompt_sent'):
    full_prompt = f"{system_prompt}\n\nUser: {message}"
    session['system_prompt_sent'] = True
else:
    full_prompt = f"User: {message}"
```

#### Strategy D: Conversation History

```python
# Use conversation history to maintain context
messages = [
    {"role": "system", "content": system_prompt},  # Only in first request
    {"role": "user", "content": message}
]
```

### 2. Context Management Strategies

#### Context Sharing Toggle

- **UI**: Simple checkbox/toggle switch in chat window
- **Label**: "Include my application data" or "Share context with AI"
- **Default**: Enabled (current behavior)
- **Savings**: Can reduce input tokens by 50-80% for simple questions

#### Smart Context Truncation

- **Resume Questions**: Include only resume-related data
- **Cover Letter Questions**: Include only personal info + job details
- **General Questions**: Minimal or no context
- **Implementation**: Analyze message keywords to determine relevant context

#### Progressive Context Loading

- **Level 1**: No context (general questions)
- **Level 2**: Basic info (name, current role)
- **Level 3**: Full context (all application data)
- **Implementation**: AI can request more context if needed

### 3. Message Optimization

#### Message Length Limits

- **Word Limit**: 200-500 words per message
- **Character Limit**: 1,000-2,500 characters
- **UI**: Show character/word count with visual indicator
- **Implementation**: Client-side validation before sending

#### Smart Model Selection

- **Simple Questions** (1-50 words): Use Gemini 2.5 Flash (1M tokens, 15 RPM)
- **Medium Questions** (51-200 words): Use Gemini 2.5 Flash (1M tokens, 15 RPM)
- **Complex Questions** (200+ words): Use Gemini 2.5 Pro (2M tokens, 2 RPM, 50/day limit)
- **Implementation**: Analyze message length, complexity, and context size
- **Note**: Gemini 2.5 Flash is the latest model and recommended for most use cases

### 4. Caching Strategies

#### Response Caching

- **Key**: Hash of message + context + model
- **TTL**: 24-48 hours for job-related content
- **Implementation**: Check cache before making API call
- **Savings**: Avoid duplicate requests for similar questions

#### Context Caching

- **Key**: Hash of user's application data
- **Update**: Only regenerate when data changes
- **Savings**: Reduce context formatting overhead

#### Smart Caching

- **Implementation**: Use embeddings to find similar cached responses
- **Threshold**: 85-90% similarity
- **Fallback**: Full API call if no good match

### 5. User Experience Enhancements

#### Cost-Aware UI

- **Character Count**: Show estimated tokens as user types
- **Context Toggle**: Show token savings when disabled
- **Model Selection**: Show cost difference between models
- **Daily Budget**: Show progress toward daily limit

#### Smart Suggestions

- **"Try without context"**: For general questions
- **"Use shorter model"**: For simple queries
- **"Combine questions"**: For related topics
- **Implementation**: Analyze message and suggest optimizations

#### Usage Analytics

- **Daily Usage**: Tokens used per day
- **Cost Breakdown**: By model, by context usage
- **Savings Opportunities**: Identify patterns for optimization
- **Trends**: Show usage patterns over time

---

## Implementation Roadmap

### Phase 1: Quick Wins (1-2 weeks)

**Goal**: Immediate 50-60% token reduction

1. **System Prompt Optimization** - HIGHEST IMPACT

   - Implement session-based caching
   - Reduce system prompt to essential instructions
   - **Expected Savings**: 1,200 tokens per request

2. **Context Toggle** - Easy UI addition

   - Simple checkbox in chat window
   - **Expected Savings**: 50-80% reduction for simple questions

3. **Token Tracking** - Monitor current usage

   - Track input/output tokens
   - Show usage vs daily limits

4. **Message Length Limits** - Simple validation
   - Character/word count display
   - Client-side validation

### Phase 2: Smart Features (2-4 weeks)

**Goal**: Intelligent optimization and user guidance

5. **Automatic Model Selection** - Reduce manual selection

   - Analyze message complexity
   - Choose optimal model automatically

6. **Response Caching** - Avoid duplicate requests

   - Cache similar responses
   - TTL-based cache management

7. **Cost-Aware UI** - Help users make informed decisions
   - Real-time token estimates
   - Usage vs limits display

### Phase 3: Advanced Optimization (4-6 weeks)

**Goal**: Maximum efficiency and user experience

8. **Smart Context Truncation** - Intelligent context management

   - Analyze message keywords
   - Include only relevant data

9. **Progressive Context Loading** - Adaptive context usage

   - Start minimal, expand as needed
   - AI-driven context requests

10. **Usage Analytics** - Long-term optimization insights
    - Detailed usage patterns
    - Optimization recommendations

---

## Technical Considerations

### API Limitations

- **Rate Limits**: 15 RPM for Flash models, 2 RPM for Pro models
- **Daily Limits**: 1,500/day for Flash, 50/day for Pro
- **Token Limits**: 1M/2M per request
- **Model Availability**: Only current models (2.5 Flash, 2.5 Pro, 2.0 Flash)
- **Cost Tracking**: Need to estimate costs accurately

### User Experience

- **Performance**: Caching shouldn't slow down responses
- **Transparency**: Users should understand what data is shared
- **Control**: Users should have control over optimizations

### Implementation Complexity

- **Frontend**: UI changes for toggles and limits
- **Backend**: Caching logic and token tracking
- **Integration**: Seamless experience across features

---

## Cost Impact Analysis

### Current Baseline

- **System Prompt**: ~1,200 tokens (sent every request)
- **Average Context**: ~2,000 tokens
- **Average Message**: ~100 tokens
- **Total Input**: ~3,300 tokens per request

### Potential Savings

- **System Prompt Optimization**: 50-60% reduction (1,200 tokens saved per request)
- **Context Toggle**: 30-50% reduction (1,000-1,700 tokens saved)
- **Message Limits**: 3-10% reduction (100-300 tokens saved)
- **Smart Model Selection**: 20-40% cost reduction
- **Caching**: 30-50% reduction for repeated queries

### ROI Calculation

- **Development Time**: 2-4 weeks for Phase 1
- **User Savings**: 40-60% reduction in token usage
- **Cost Recovery**: Break-even in 1-2 months of usage

### Free Tier Strategy

**Priority 1: Stay Within Limits**

- Implement usage tracking to prevent hitting daily limits
- Show remaining requests per day
- Graceful degradation when limits are reached

**Priority 2: Maximize Value**

- Use system prompt optimization (saves 1,200 tokens per request)
- Implement context toggle (saves 50-80% of remaining tokens)
- Smart model selection (use 2.5 Flash for most questions, 2.5 Pro sparingly for complex reasoning)

**Priority 3: User Experience**

- Clear indicators of usage vs limits
- Suggestions for when to use each model
- Caching to avoid duplicate requests

---

## Next Steps

1. **Implement Phase 1 features** for immediate cost savings
2. **Monitor usage patterns** to identify optimization opportunities
3. **Gather user feedback** on cost-saving features
4. **Iterate and expand** based on usage data and user needs
