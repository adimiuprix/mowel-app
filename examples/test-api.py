"""
Simple Python test script for Mowel API
Run: python examples/test-api.py
"""

import requests
import json

API_KEY = "mowel_live_f1702e76c5229d0c14a0e30428c457a1e103f3fcd181a750e9e345c2a7066a7a"
BASE_URL = "http://localhost:3000/api/v1"

def test_chat_completion():
    print("🚀 Testing Mowel AI Gateway API...\n")
    
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {API_KEY}"
    }
    
    payload = {
        "model": "anthropic/claude-haiku-4.5",
        "messages": [
            {
                "role": "user",
                "content": "Explain what an API gateway is in one sentence"
            }
        ],
        "temperature": 0.7,
        "max_tokens": 100
    }
    
    print("📤 Sending request...")
    print(f"Model: {payload['model']}")
    print(f"Prompt: {payload['messages'][0]['content']}")
    print("")
    
    try:
        response = requests.post(
            f"{BASE_URL}/chat/completions",
            headers=headers,
            json=payload
        )
        
        if response.status_code != 200:
            print(f"❌ Error {response.status_code}:")
            print(response.json())
            return
        
        data = response.json()
        
        print("✅ Response received!\n")
        print(f"📝 Assistant: {data['choices'][0]['message']['content']}")
        print("")
        print("📊 Token Usage:")
        print(f"   - Prompt tokens: {data['usage']['prompt_tokens']}")
        print(f"   - Completion tokens: {data['usage']['completion_tokens']}")
        print(f"   - Total tokens: {data['usage']['total_tokens']}")
        
    except Exception as e:
        print(f"❌ Request failed: {str(e)}")

if __name__ == "__main__":
    test_chat_completion()
