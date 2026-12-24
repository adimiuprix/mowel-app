/**
 * Test script with updated model names (our internal names)
 * Run: node examples/test-api-updated.js
 */

const API_KEY = "mowel_live_c8784f3a052a7ece161c62aacb8569d3cd015153fca48327a868cfd03eaa5e08";
const BASE_URL = "http://localhost:3000/api/v1";

async function listAvailableModels() {
  console.log("📋 Fetching available models...\n");
  
  const response = await fetch("http://localhost:3000/api/models");
  const data = await response.json();
  
  console.log("Available models:");
  data.data.forEach(model => {
    console.log(`  - ${model.name} (${model.displayName}) - ${model.provider}`);
  });
  console.log("");
}

async function testChatCompletion() {
  console.log("🚀 Testing Mowel AI Gateway API with internal model names...\n");

  // Using our internal model name (not OpenRouter format)
  const payload = {
    model: "claude-haiku-4.5", // Our internal name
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
    console.log("Model (internal name):", payload.model);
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
    console.log("   - Prompt tokens:", data.usage?.prompt_tokens || "N/A");
    console.log("   - Completion tokens:", data.usage?.completion_tokens || "N/A");
    console.log("   - Total tokens:", data.usage?.total_tokens || "N/A");
    
  } catch (error) {
    console.error("❌ Request failed:", error.message);
  }
}

async function testInvalidModel() {
  console.log("\n🧪 Testing with invalid model (should fail)...\n");
  
  const payload = {
    model: "some-random-model", // Model not in our database
    messages: [{ role: "user", content: "Hello" }]
  };

  try {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.log("✅ Correctly rejected invalid model:");
      console.log("   Error:", data.error.message);
    } else {
      console.log("❌ Should have rejected invalid model!");
    }
    
  } catch (error) {
    console.error("❌ Request failed:", error.message);
  }
}

// Run tests
(async () => {
  await listAvailableModels();
  await testChatCompletion();
  await testInvalidModel();
})();
