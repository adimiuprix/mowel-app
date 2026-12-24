/**
 * Final comprehensive test
 * Run: node examples/test-final.js
 */

const API_KEY = "mowel_live_c8784f3a052a7ece161c62aacb8569d3cd015153fca48327a868cfd03eaa5e08";
const BASE_URL = "http://localhost:3000/api/v1";

async function test(testName, modelName, shouldSucceed = true) {
  console.log(`\n🧪 Test: ${testName}`);
  console.log(`   Model: ${modelName}`);
  
  const payload = {
    model: modelName,
    messages: [{ role: "user", content: "Say 'OK'" }],
    max_tokens: 10, // Keep it small to save credits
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
    
    if (response.ok && shouldSucceed) {
      console.log(`   ✅ Success: ${data.choices[0].message.content}`);
      return true;
    } else if (!response.ok && !shouldSucceed) {
      console.log(`   ✅ Correctly rejected: ${data.error.message}`);
      return true;
    } else {
      console.log(`   ❌ Unexpected result`);
      return false;
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    return false;
  }
}

async function runTests() {
  console.log("=" .repeat(70));
  console.log("🔐 Mowel AI Gateway - Single Source of Truth Validation Tests");
  console.log("=" .repeat(70));

  let passed = 0;
  let total = 0;

  // Test 1: Valid internal model name
  total++;
  if (await test("Valid internal model name", "gpt-4o-mini", true)) passed++;

  // Test 2: Invalid model (not in our database)
  total++;
  if (await test("Invalid model (random name)", "gpt-9000-ultra", false)) passed++;

  // Test 3: OpenRouter format (should be rejected)
  total++;
  if (await test("OpenRouter format (bypass attempt)", "openai/gpt-4o-mini", false)) passed++;

  // Test 4: Another valid model
  total++;
  if (await test("Another valid model", "deepseek-chat", true)) passed++;

  // Test 5: Inactive model attempt
  total++;
  if (await test("Non-existent provider model", "meta/llama-3", false)) passed++;

  console.log("\n" + "=".repeat(70));
  console.log(`📊 Results: ${passed}/${total} tests passed`);
  console.log("=".repeat(70));
  
  if (passed === total) {
    console.log("\n✅ All security validations working correctly!");
    console.log("   - Users can only use models in our database");
    console.log("   - OpenRouter model names are blocked");
    console.log("   - Invalid models are rejected");
  } else {
    console.log("\n⚠️  Some tests failed. Review the results above.");
  }
}

runTests();
