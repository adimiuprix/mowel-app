const API_KEY = "mowel_live_c8784f3a052a7ece161c62aacb8569d3cd015153fca48327a868cfd03eaa5e08";
const BASE_URL = "http://localhost:3000/api/v1";

async function testDetailed(modelName) {
  console.log(`\nTesting: ${modelName}`);
  
  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: modelName,
      messages: [{ role: "user", content: "Hi" }],
      max_tokens: 10,
    })
  });

  const data = await response.json();
  console.log(`Status: ${response.status}`);
  console.log(`Response:`, JSON.stringify(data, null, 2));
}

(async () => {
  await testDetailed("openai/gpt-4o-mini");
  await testDetailed("deepseek-chat");
})();
