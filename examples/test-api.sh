#!/bin/bash

# Simple bash/curl test script for Mowel API
# Run: bash examples/test-api.sh

API_KEY="mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a"
BASE_URL="http://localhost:3000/api/v1"

echo "🚀 Testing Mowel AI Gateway API..."
echo ""

echo "📤 Sending request..."
echo "Model: anthropic/claude-haiku-4.5"
echo "Prompt: Tell me a fun fact about programming"
echo ""

curl -X POST "${BASE_URL}/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${API_KEY}" \
  -d '{
    "model": "anthropic/claude-haiku-4.5",
    "messages": [
      {
        "role": "user",
        "content": "Tell me a fun fact about programming"
      }
    ],
    "temperature": 0.7,
    "max_tokens": 100
  }' | jq '.'

echo ""
echo "✅ Request completed!"
