# Mowel AI Gateway - API Usage Examples

## 🔑 API Key Information

**User:** yokshire@gmail.com  
**API Key:** `mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a`

> ⚠️ **Note:** Keep your API key secure. Never commit it to version control or share it publicly.

---

## 📡 API Endpoint

**Base URL:** `http://localhost:3000/api/v1`  
**Production URL:** `https://your-domain.com/api/v1`

---

## 🚀 Example 1: cURL (Command Line)

### Basic Chat Completion

```bash
curl -X POST http://localhost:3000/api/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a" \
  -d '{
    "model": "anthropic/claude-haiku-4.5",
    "messages": [
      {
        "role": "user",
        "content": "Hello, how are you?"
      }
    ],
    "temperature": 0.7,
    "max_tokens": 100
  }'
```

### With System Message

```bash
curl -X POST http://localhost:3000/api/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a" \
  -d '{
    "model": "anthropic/claude-sonnet-4",
    "messages": [
      {
        "role": "system",
        "content": "You are a helpful coding assistant."
      },
      {
        "role": "user",
        "content": "Write a Python function to calculate fibonacci numbers"
      }
    ],
    "temperature": 0.5,
    "max_tokens": 500
  }'
```

---

## 🐍 Example 2: Python

### Using `requests` Library

```python
import requests
import json

API_KEY = "mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a"
BASE_URL = "http://localhost:3000/api/v1"

def chat_completion(messages, model="anthropic/claude-haiku-4.5", temperature=0.7):
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {API_KEY}"
    }
    
    payload = {
        "model": model,
        "messages": messages,
        "temperature": temperature
    }
    
    response = requests.post(
        f"{BASE_URL}/chat/completions",
        headers=headers,
        json=payload
    )
    
    return response.json()

# Example usage
messages = [
    {"role": "user", "content": "What is the capital of France?"}
]

result = chat_completion(messages)
print(result["choices"][0]["message"]["content"])
```

### Using OpenAI SDK (Compatible)

```python
from openai import OpenAI

# Point to your Mowel Gateway
client = OpenAI(
    api_key="mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a",
    base_url="http://localhost:3000/api/v1"
)

# Use it like regular OpenAI
response = client.chat.completions.create(
    model="openai/gpt-4o",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Explain quantum computing in simple terms"}
    ],
    temperature=0.7,
    max_tokens=500
)

print(response.choices[0].message.content)
```

---

## 🟢 Example 3: Node.js / JavaScript

### Using `fetch` (Node.js 18+)

```javascript
const API_KEY = "mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a";
const BASE_URL = "http://localhost:3000/api/v1";

async function chatCompletion(messages, model = "anthropic/claude-haiku-4.5") {
  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7
    })
  });
  
  return await response.json();
}

// Example usage
const messages = [
  { role: "user", content: "Write a haiku about programming" }
];

chatCompletion(messages)
  .then(result => {
    console.log(result.choices[0].message.content);
  })
  .catch(error => {
    console.error("Error:", error);
  });
```

### Using `axios`

```javascript
const axios = require('axios');

const API_KEY = "mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a";
const BASE_URL = "http://localhost:3000/api/v1";

async function chatCompletion(messages, model = "anthropic/claude-haiku-4.5") {
  try {
    const response = await axios.post(
      `${BASE_URL}/chat/completions`,
      {
        model,
        messages,
        temperature: 0.7,
        max_tokens: 500
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        }
      }
    );
    
    return response.data;
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
    throw error;
  }
}

// Example usage
const messages = [
  { role: "system", content: "You are a helpful assistant." },
  { role: "user", content: "Explain the difference between var, let, and const in JavaScript" }
];

chatCompletion(messages)
  .then(result => {
    console.log(result.choices[0].message.content);
  });
```

---

## 🦀 Example 4: Rust

```rust
use reqwest;
use serde_json::json;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api_key = "mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a";
    let base_url = "http://localhost:3000/api/v1";
    
    let client = reqwest::Client::new();
    
    let payload = json!({
        "model": "anthropic/claude-haiku-4.5",
        "messages": [
            {
                "role": "user",
                "content": "What is Rust programming language?"
            }
        ],
        "temperature": 0.7
    });
    
    let response = client
        .post(format!("{}/chat/completions", base_url))
        .header("Content-Type", "application/json")
        .header("Authorization", format!("Bearer {}", api_key))
        .json(&payload)
        .send()
        .await?;
    
    let result: serde_json::Value = response.json().await?;
    println!("{:#?}", result);
    
    Ok(())
}
```

---

## 🔵 Example 5: Go

```go
package main

import (
    "bytes"
    "encoding/json"
    "fmt"
    "io/ioutil"
    "net/http"
)

type Message struct {
    Role    string `json:"role"`
    Content string `json:"content"`
}

type ChatRequest struct {
    Model       string    `json:"model"`
    Messages    []Message `json:"messages"`
    Temperature float64   `json:"temperature"`
}

func main() {
    apiKey := "mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a"
    baseURL := "http://localhost:3000/api/v1"
    
    request := ChatRequest{
        Model: "anthropic/claude-haiku-4.5",
        Messages: []Message{
            {Role: "user", Content: "What is Go programming language?"},
        },
        Temperature: 0.7,
    }
    
    jsonData, _ := json.Marshal(request)
    
    req, _ := http.NewRequest("POST", baseURL+"/chat/completions", bytes.NewBuffer(jsonData))
    req.Header.Set("Content-Type", "application/json")
    req.Header.Set("Authorization", "Bearer "+apiKey)
    
    client := &http.Client{}
    resp, err := client.Do(req)
    if err != nil {
        panic(err)
    }
    defer resp.Body.Close()
    
    body, _ := ioutil.ReadAll(resp.Body)
    fmt.Println(string(body))
}
```

---

## 📱 Example 6: React / Next.js Frontend

```typescript
// lib/mowel-client.ts
const API_KEY = process.env.NEXT_PUBLIC_MOWEL_API_KEY!;
const BASE_URL = process.env.NEXT_PUBLIC_MOWEL_BASE_URL || "http://localhost:3000/api/v1";

export interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function chatCompletion(
  messages: Message[],
  model = "anthropic/claude-haiku-4.5"
) {
  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }

  return await response.json();
}
```

```typescript
// components/ChatBox.tsx
"use client";

import { useState } from "react";
import { chatCompletion, type Message } from "@/lib/mowel-client";

export default function ChatBox() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await chatCompletion(newMessages);
      const assistantMessage: Message = {
        role: "assistant",
        content: response.choices[0].message.content,
      };
      setMessages([...newMessages, assistantMessage]);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-box">
      <div className="messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.role}`}>
            {msg.content}
          </div>
        ))}
      </div>
      <div className="input-box">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type a message..."
          disabled={loading}
        />
        <button onClick={handleSend} disabled={loading}>
          {loading ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  );
}
```

---

## 🔐 Environment Variables (.env)

```bash
# For client applications
MOWEL_API_KEY=mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a
MOWEL_BASE_URL=http://localhost:3000/api/v1

# For Next.js (public)
NEXT_PUBLIC_MOWEL_API_KEY=mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a
NEXT_PUBLIC_MOWEL_BASE_URL=http://localhost:3000/api/v1
```

---

## 🎯 Available Models

Based on your seeded database:

- `openai/gpt-4o` - OpenAI GPT-4 Turbo
- `anthropic/claude-haiku-4.5` - OpenAI GPT-3.5 Turbo
- `claude-3-opus` - Anthropic Claude 3 Opus
- `anthropic/claude-sonnet-4` - Anthropic Claude 3 Sonnet
- `anthropic/claude-haiku-4.5` - Anthropic Claude 3 Haiku
- `gemini-1.5-pro` - Google Gemini 1.5 Pro
- `gemini-1.5-flash` - Google Gemini 1.5 Flash
- `deepseek-chat` - DeepSeek Chat
- `dall-e-3` - DALL-E 3 (image generation)

---

## 📊 Response Format

```json
{
  "id": "chatcmpl-123",
  "object": "chat.completion",
  "created": 1677652288,
  "model": "anthropic/claude-haiku-4.5",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Hello! I'm doing well, thank you for asking. How can I assist you today?"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 20,
    "total_tokens": 30
  }
}
```

---

## ⚠️ Error Handling

### Common Error Codes

- `401 Unauthorized` - Invalid or missing API key
- `403 Forbidden` - Quota exceeded or key expired
- `400 Bad Request` - Invalid request format
- `500 Internal Server Error` - Server error

### Example Error Response

```json
{
  "error": {
    "message": "Invalid API key",
    "type": "authentication_error",
    "code": "invalid_api_key"
  }
}
```

---

## 💡 Best Practices

1. **Store API keys securely** - Use environment variables, never hardcode
2. **Handle errors gracefully** - Implement retry logic and error messages
3. **Monitor usage** - Track token consumption to manage costs
4. **Use appropriate models** - Choose based on task complexity and cost
5. **Implement rate limiting** - On client side to avoid overwhelming the API
6. **Cache responses** - When appropriate to reduce API calls

---

## 📞 Support

For issues or questions:
- Check API key status in dashboard: http://localhost:3000/user/keys
- Monitor usage: http://localhost:3000/user/credits
- Contact: yokshire@gmail.com

---

**Happy coding! 🚀**
