"""
Test N8N Webhook
Purpose: Manually test if the N8N webhook is reachable and working
"""

import requests
import json
import uuid

# N8N Webhook URL
WEBHOOK_URL = "https://chilukoti.app.n8n.cloud/webhook-test/task-sync"

# Test task data
test_task = {
    "id": str(uuid.uuid4()),
    "title": "Test Webhook Task",
    "description": "Testing N8N webhook connection",
    "status": "To Do",
    "priority": "High",
    "due_date": None,
    "platform_source": "web",
    "loop_token": str(uuid.uuid4())
}

print("=" * 60)
print("Testing N8N Webhook")
print("=" * 60)
print(f"Webhook URL: {WEBHOOK_URL}")
print(f"Task Data: {json.dumps(test_task, indent=2)}")
print("=" * 60)

try:
    # Send POST request to N8N webhook
    response = requests.post(
        WEBHOOK_URL,
        json=test_task,
        timeout=10
    )
    
    print(f"\n✅ Response Status: {response.status_code}")
    print(f"✅ Response Headers: {dict(response.headers)}")
    
    if response.text:
        print(f"✅ Response Body: {response.text}")
    
    if response.status_code == 200:
        print("\n🎉 SUCCESS! N8N webhook is working!")
    else:
        print(f"\n⚠️ WARNING: Webhook returned status {response.status_code}")
        
except requests.exceptions.Timeout:
    print("\n❌ ERROR: Request timed out (10 seconds)")
    print("   - Check if N8N workflow is active")
    print("   - Verify webhook URL is correct")
    
except requests.exceptions.ConnectionError:
    print("\n❌ ERROR: Could not connect to N8N")
    print("   - Check your internet connection")
    print("   - Verify N8N instance is running")
    
except Exception as e:
    print(f"\n❌ ERROR: {type(e).__name__}: {e}")

print("=" * 60)
