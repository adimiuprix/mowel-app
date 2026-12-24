/**
 * Simple Node.js test script for Mowel API
 * Run: node examples/test-api.js
 */

const API_KEY = "mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a";
const BASE_URL = "http://localhost:3000/api/v1";

async function testChatCompletion() {
  console.log("🚀 Testing Mowel AI Gateway API...\n");

  const payload = {
    model: "anthropic/claude-haiku-4.5", // Latest Claude Haiku
    messages: [
      {
        role: "user",
        content: "Say hello in 3 different languages"
      }
    ],
    temperature: 0.7,
    max_tokens: 100
  };

  try {
    console.log("📤 Sending request...");
    console.log("Model:", payload.model);
    console.log("Prompt:", payload.messages[0].content);
    console.log("");

    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("❌ Error:", error);
      return;
    }

    const data = await response.json();
    
    console.log("✅ Response received!\n");
    console.log("📝 Assistant:", data.choices[0].message.content);
    console.log("");
    console.log("📊 Token Usage:");
    console.log("   - Prompt tokens:", data.usage.prompt_tokens);
    console.log("   - Completion tokens:", data.usage.completion_tokens);
    console.log("   - Total tokens:", data.usage.total_tokens);
    
  } catch (error) {
    console.error("❌ Request failed:", error.message);
  }
}

testChatCompletion();
