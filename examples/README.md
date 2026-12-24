# Mowel API Examples

Collection of ready-to-use examples for interacting with Mowel AI Gateway API.

## 📁 Files

- `api-usage.md` - Comprehensive documentation with examples in multiple languages
- `test-api-updated.js` - Node.js test script with internal model names ✅
- `test-final.js` - Security validation tests
- `README.md` - This file

## 🚀 Quick Start

### Node.js
```bash
node examples/test-api-updated.js
```

### Security Tests
```bash
node examples/test-final.js
```

## 🔑 API Key

The examples use this API key:
```
mowel_live_c8784f3a052a7ece161c62aacb8569d3cd015153fca48327a868cfd03eaa5e08
```

**User:** yokshire@gmail.com

> ⚠️ This is a development API key. Never commit production keys to version control.

## 📡 Endpoints

**Local:**
- Gateway: `http://localhost:3000/api/v1`
- Models List: `http://localhost:3000/api/v1/models`

**Production:** Update `BASE_URL` in each script

## 🎯 Available Models (Use Internal Names)

**IMPORTANT:** Use our internal model names, NOT OpenRouter format!

### ✅ Correct Usage (Internal Names):
```json
{
  "model": "claude-haiku-4.5",
  "messages": [...]
}
```

### ❌ Wrong Usage (OpenRouter Format - Will Be Rejected):
```json
{
  "model": "anthropic/claude-haiku-4.5",
  "messages": [...]
}
```

### Available Models:

| Internal Name | Display Name | Provider | Type |
|--------------|--------------|----------|------|
| `gpt-4o` | GPT-4 Omni | OpenAI | Text |
| `gpt-4o-mini` | GPT-4 Omni Mini | OpenAI | Text |
| `claude-sonnet-4` | Claude Sonnet 4 | Anthropic | Text |
| `claude-haiku-4.5` | Claude Haiku 4.5 | Anthropic | Text (Recommended) |
| `claude-opus-4` | Claude Opus 4 | Anthropic | Text |
| `gemini-flash-1.5` | Gemini 1.5 Flash | Google | Text |
| `gemini-pro-1.5` | Gemini 1.5 Pro | Google | Text |
| `deepseek-chat` | DeepSeek Chat | DeepSeek | Text |
| `dall-e-3` | DALL-E 3 | OpenAI | Image |

**Get live list:** `GET /api/v1/models`

## 🔒 Security Features

✅ **Model Validation** - Only models in our database can be used  
✅ **OpenRouter Format Blocked** - Direct OpenRouter names rejected  
✅ **Active/Available Check** - Inactive models automatically blocked  
✅ **Single Source of Truth** - Database controls all model access  

## 💡 Tips

1. **Always use internal model names** - OpenRouter format will be rejected
2. **Check /api/v1/models** - Get current list of available models
3. **Monitor token usage** - Track costs at `/user/credits`
4. **Use environment variables** - Store API keys in `.env` files
5. **Handle errors gracefully** - Check response status codes

## 📖 Full Documentation

See `api-usage.md` for:
- Complete API reference
- Examples in 6+ programming languages
- Error handling patterns
- Best practices
- React/Next.js integration

## 🧪 Test Results

Latest test (Node.js):
```
✅ Security: OpenRouter format blocked
✅ Validation: Invalid models rejected
✅ Gateway: Request succeeded with internal name
```

## 🔗 Resources

- Dashboard: http://localhost:3000/user/keys
- Credits: http://localhost:3000/user/credits
- Models List: http://localhost:3000/api/v1/models
- OpenRouter Docs: https://openrouter.ai/docs (for reference only)

---

**Note:** We use OpenRouter as the backend provider, but you interact with our gateway using our own model names for security and control.
