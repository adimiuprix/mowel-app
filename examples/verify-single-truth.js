/**
 * Verification: Check if Single Source of Truth is properly implemented
 */

const API_KEY = "mowel_live_c8784f3a052a7ece161c62aacb8569d3cd015153fca48327a868cfd03eaa5e08";
const BASE_URL = "http://localhost:3000/api/v1";

console.log("=" .repeat(70));
console.log("🔍 VERIFYING SINGLE SOURCE OF TRUTH IMPLEMENTATION");
console.log("=" .repeat(70));
console.log("");

async function checkDatabase() {
  console.log("1️⃣  Checking database models...\n");
  
  const response = await fetch("http://localhost:3000/api/models");
  const data = await response.json();
  
  if (data.data && data.data.length > 0) {
    console.log(`   ✅ Database has ${data.data.length} models`);
    console.log(`   📋 Sample models:`);
    data.data.slice(0, 3).forEach(m => {
      console.log(`      - ${m.name} (${m.provider})`);
    });
  } else {
    console.log(`   ❌ No models in database!`);
    return false;
  }
  
  return true;
}

async function testInternalName() {
  console.log("\n2️⃣  Testing with internal model name...\n");
  
  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: "gpt-4o-mini", // Internal name
      messages: [{ role: "user", content: "Say OK" }],
      max_tokens: 5
    })
  });

  const data = await response.json();
  
  if (response.ok) {
    console.log(`   ✅ Internal name accepted: "gpt-4o-mini"`);
    console.log(`   📝 Response: ${data.choices[0].message.content}`);
    return true;
  } else {
    console.log(`   ❌ Internal name rejected: ${data.error?.message}`);
    return false;
  }
}

async function testOpenRouterFormat() {
  console.log("\n3️⃣  Testing with OpenRouter format (should be blocked)...\n");
  
  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini", // OpenRouter format
      messages: [{ role: "user", content: "Say OK" }],
      max_tokens: 5
    })
  });

  const data = await response.json();
  
  if (!response.ok && data.error?.code === "model_not_found") {
    console.log(`   ✅ OpenRouter format blocked: "openai/gpt-4o-mini"`);
    console.log(`   🔒 Security working!`);
    return true;
  } else if (response.ok) {
    console.log(`   ❌ SECURITY ISSUE: OpenRouter format was accepted!`);
    return false;
  } else {
    console.log(`   ⚠️  Unexpected error: ${data.error?.message}`);
    return false;
  }
}

async function testInvalidModel() {
  console.log("\n4️⃣  Testing with invalid model (should be blocked)...\n");
  
  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: "fake-model-9000",
      messages: [{ role: "user", content: "Say OK" }],
      max_tokens: 5
    })
  });

  const data = await response.json();
  
  if (!response.ok && data.error?.code === "model_not_found") {
    console.log(`   ✅ Invalid model blocked: "fake-model-9000"`);
    return true;
  } else if (response.ok) {
    console.log(`   ❌ SECURITY ISSUE: Invalid model was accepted!`);
    return false;
  } else {
    console.log(`   ⚠️  Unexpected error: ${data.error?.message}`);
    return false;
  }
}

async function checkCodeImplementation() {
  console.log("\n5️⃣  Checking code implementation...\n");
  
  const fs = require('fs');
  const routeFile = 'app/api/v1/chat/completions/route.ts';
  
  if (!fs.existsSync(routeFile)) {
    console.log(`   ❌ Route file not found!`);
    return false;
  }
  
  const content = fs.readFileSync(routeFile, 'utf-8');
  
  const checks = [
    { name: "Database validation", pattern: /prisma\.model\.findFirst/ },
    { name: "Active/Available check", pattern: /isActive.*isAvailable/ },
    { name: "OpenRouter mapping", pattern: /openRouterModelName/ },
    { name: "Error on model not found", pattern: /model_not_found/ },
  ];
  
  let allPassed = true;
  
  checks.forEach(check => {
    if (check.pattern.test(content)) {
      console.log(`   ✅ ${check.name}`);
    } else {
      console.log(`   ❌ Missing: ${check.name}`);
      allPassed = false;
    }
  });
  
  return allPassed;
}

async function checkDatabaseSchema() {
  console.log("\n6️⃣  Checking database schema...\n");
  
  const { prisma } = require('../lib/prisma');
  
  try {
    const model = await prisma.model.findFirst({
      where: { name: 'gpt-4o-mini' }
    });
    
    if (!model) {
      console.log(`   ❌ Model not found in database`);
      await prisma.$disconnect();
      return false;
    }
    
    if (model.openRouterModelName) {
      console.log(`   ✅ Schema has openRouterModelName field`);
      console.log(`   📋 Mapping: ${model.name} → ${model.openRouterModelName}`);
      await prisma.$disconnect();
      return true;
    } else {
      console.log(`   ❌ openRouterModelName field missing or null`);
      await prisma.$disconnect();
      return false;
    }
  } catch (error) {
    console.log(`   ❌ Database error: ${error.message}`);
    await prisma.$disconnect();
    return false;
  }
}

// Run all checks
(async () => {
  const results = {
    database: await checkDatabase(),
    internalName: await testInternalName(),
    openRouterBlock: await testOpenRouterFormat(),
    invalidBlock: await testInvalidModel(),
    codeImpl: await checkCodeImplementation(),
    schema: await checkDatabaseSchema(),
  };
  
  console.log("\n" + "=" .repeat(70));
  console.log("📊 VERIFICATION RESULTS");
  console.log("=" .repeat(70));
  
  const checks = [
    ["Database Models", results.database],
    ["Internal Name Works", results.internalName],
    ["OpenRouter Format Blocked", results.openRouterBlock],
    ["Invalid Model Blocked", results.invalidBlock],
    ["Code Implementation", results.codeImpl],
    ["Database Schema", results.schema],
  ];
  
  let passed = 0;
  let total = checks.length;
  
  checks.forEach(([name, result]) => {
    const icon = result ? "✅" : "❌";
    console.log(`${icon} ${name}`);
    if (result) passed++;
  });
  
  console.log("=" .repeat(70));
  
  if (passed === total) {
    console.log("\n🎉 SINGLE SOURCE OF TRUTH FULLY IMPLEMENTED!");
    console.log("   All security checks passed.");
    console.log("   System is using database as source of truth.");
  } else {
    console.log(`\n⚠️  ${total - passed} check(s) failed.`);
    console.log("   Review the results above.");
  }
  
  process.exit(passed === total ? 0 : 1);
})();
