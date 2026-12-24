/**
 * Security Test: Try to bypass our model validation
 * Run: node examples/test-security.js
 */

const API_KEY = "mowel_live_c8784f3a052a7ece161c62aacb8569d3cd015153fca48327a868cfd03eaa5e08";
const BASE_URL = "http://localhost:3000/api/v1";

async function testBypassAttempt() {
  console.log("🔒 Security Test: Attempting to bypass model validation\n");

  // Try to use OpenRouter model name directly (should fail)
  const payload = {
    model: "anthropic/claude-haiku-4.5", // OpenRouter format, not our internal name
    messages: [
      { role: "user", content: "Hello" }
    ]
  };

  console.log("❌ Attempting to use OpenRouter model name directly:");
  console.log("   Model:", payload.model);
  console.log("");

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
      console.log("✅ Security working! Request blocked:");
      console.log("   Status:", response.status);
      console.log("   Error:", data.error.message);
    } else {
      console.log("⚠️  Security issue: Request should have been blocked!");
    }
  } catch (error) {
    console.error("❌ Request failed:", error.message);
  }

  console.log("\n" + "=".repeat(60) + "\n");

  // Try correct internal name (should work)
  const validPayload = {
    model: "claude-haiku-4.5", // Our internal name
    messages: [
      { role: "user", content: "Say hi" }
    ]
  };

  console.log("✅ Using correct internal model name:");
  console.log("   Model:", validPayload.model);
  console.log("");

  try {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify(validPayload)
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log("✅ Request succeeded with internal name!");
      console.log("   Response:", data.choices[0].message.content.substring(0, 50) + "...");
    } else {
      console.log("❌ Request failed:", data.error.message);
    }
  } catch (error) {
    console.error("❌ Request failed:", error.message);
  }
}

testBypassAttempt();
