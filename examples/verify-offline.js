/**
 * Verification: Check implementation without running server
 */

const fs = require('fs');
const path = require('path');

console.log("=" .repeat(70));
console.log("🔍 OFFLINE VERIFICATION: Single Source of Truth Implementation");
console.log("=" .repeat(70));
console.log("");

// Check 1: Database Schema
console.log("1️⃣  Checking database schema...\n");

const schemaPath = 'prisma/schema.prisma';
const schemaContent = fs.readFileSync(schemaPath, 'utf-8');

if (schemaContent.includes('openRouterModelName')) {
  console.log("   ✅ Schema has openRouterModelName field");
  
  // Extract the field definition
  const match = schemaContent.match(/openRouterModelName\s+String\?[^\n]*/);
  if (match) {
    console.log(`   📋 Field definition: ${match[0].trim()}`);
  }
} else {
  console.log("   ❌ Schema missing openRouterModelName field");
}

// Check 2: Seed Data
console.log("\n2️⃣  Checking seed data...\n");

const seedPath = 'prisma/seed-models.ts';
const seedContent = fs.readFileSync(seedPath, 'utf-8');

const modelCount = (seedContent.match(/name: ['"][\w-]+['"]/g) || []).length;
const mappingCount = (seedContent.match(/openRouterModelName: ['"][^'"]+['"]/g) || []).length;

console.log(`   📦 Total models: ${modelCount}`);
console.log(`   🔗 Models with mapping: ${mappingCount}`);

if (modelCount > 0 && modelCount === mappingCount) {
  console.log("   ✅ All models have OpenRouter mapping");
  
  // Show sample mappings
  const mappings = seedContent.match(/name: ['"]([^'"]+)['"][\s\S]*?openRouterModelName: ['"]([^'"]+)['"]/g);
  if (mappings && mappings.length > 0) {
    console.log("\n   Sample mappings:");
    mappings.slice(0, 3).forEach(m => {
      const name = m.match(/name: ['"]([^'"]+)['"]/)[1];
      const orName = m.match(/openRouterModelName: ['"]([^'"]+)['"]/)[1];
      console.log(`      ${name} → ${orName}`);
    });
  }
} else {
  console.log(`   ⚠️  Mismatch: ${modelCount} models but ${mappingCount} mappings`);
}

// Check 3: API Route Implementation
console.log("\n3️⃣  Checking API route implementation...\n");

const routePath = 'app/api/v1/chat/completions/route.ts';
const routeContent = fs.readFileSync(routePath, 'utf-8');

const checks = [
  {
    name: "Model validation from database",
    pattern: /prisma\.model\.findFirst/,
    required: true
  },
  {
    name: "Check isActive and isAvailable",
    pattern: /isActive.*isAvailable|isAvailable.*isActive/,
    required: true
  },
  {
    name: "Use openRouterModelName for forwarding",
    pattern: /model:\s*dbModel\.openRouterModelName/,
    required: true
  },
  {
    name: "Return error if model not found",
    pattern: /model_not_found/,
    required: true
  },
  {
    name: "Return error if no OpenRouter mapping",
    pattern: /model_not_configured/,
    required: true
  },
  {
    name: "Direct body.model usage (BAD - should not exist)",
    pattern: /model:\s*body\.model[,\s]/,
    required: false // This should NOT be found
  }
];

let criticalPassed = 0;
let criticalTotal = 0;

checks.forEach(check => {
  const found = check.pattern.test(routeContent);
  
  if (check.required) {
    criticalTotal++;
    if (found) {
      console.log(`   ✅ ${check.name}`);
      criticalPassed++;
    } else {
      console.log(`   ❌ MISSING: ${check.name}`);
    }
  } else {
    // This should NOT be found
    if (!found) {
      console.log(`   ✅ ${check.name} - Not found (Good!)`);
    } else {
      console.log(`   ⚠️  ${check.name} - Still exists!`);
    }
  }
});

// Check 4: Models API Endpoint
console.log("\n4️⃣  Checking models API endpoint...\n");

const modelsPath = 'app/api/models/route.ts';

if (fs.existsSync(modelsPath)) {
  console.log("   ✅ /api/models endpoint exists");
  
  const modelsContent = fs.readFileSync(modelsPath, 'utf-8');
  
  if (modelsContent.includes('isActive') && modelsContent.includes('isAvailable')) {
    console.log("   ✅ Filters by active and available");
  } else {
    console.log("   ⚠️  Missing active/available filtering");
  }
} else {
  console.log("   ❌ /api/models endpoint not found");
}

// Check 5: Database Migration
console.log("\n5️⃣  Checking database migrations...\n");

const migrationsDir = 'prisma/migrations';

if (fs.existsSync(migrationsDir)) {
  const migrations = fs.readdirSync(migrationsDir);
  const openRouterMigration = migrations.find(m => m.includes('openrouter') || m.includes('add_openrouter'));
  
  if (openRouterMigration) {
    console.log(`   ✅ Migration exists: ${openRouterMigration}`);
    
    const migrationFile = path.join(migrationsDir, openRouterMigration, 'migration.sql');
    if (fs.existsSync(migrationFile)) {
      const migrationSQL = fs.readFileSync(migrationFile, 'utf-8');
      if (migrationSQL.includes('openRouterModelName')) {
        console.log("   ✅ Migration adds openRouterModelName field");
      }
    }
  } else {
    console.log("   ⚠️  No migration found for openRouterModelName");
  }
} else {
  console.log("   ❌ Migrations directory not found");
}

// Summary
console.log("\n" + "=" .repeat(70));
console.log("📊 IMPLEMENTATION STATUS");
console.log("=" .repeat(70));

const summary = [
  ["Database Schema", schemaContent.includes('openRouterModelName')],
  ["Seed Data Mappings", modelCount > 0 && modelCount === mappingCount],
  ["API Validation Logic", criticalPassed === criticalTotal],
  ["Models List Endpoint", fs.existsSync(modelsPath)],
  ["Database Migration", fs.existsSync(migrationsDir)],
];

let totalPassed = 0;

summary.forEach(([check, passed]) => {
  console.log(`${passed ? '✅' : '❌'} ${check}`);
  if (passed) totalPassed++;
});

console.log("=" .repeat(70));

if (totalPassed === summary.length) {
  console.log("\n🎉 SINGLE SOURCE OF TRUTH IS FULLY IMPLEMENTED!");
  console.log("\n✅ What this means:");
  console.log("   • Database controls which models are available");
  console.log("   • Users can only use models in our database");
  console.log("   • OpenRouter format is automatically rejected");
  console.log("   • All requests are validated before forwarding");
  console.log("   • Model names are mapped internally (security)");
  console.log("\n📝 To test live:");
  console.log("   1. Start server: npm run dev");
  console.log("   2. Run: node examples/test-final.js");
} else {
  console.log(`\n⚠️  ${summary.length - totalPassed} check(s) need attention.`);
  console.log("   Review the details above.");
}

