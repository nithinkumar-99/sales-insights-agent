#!/usr/bin/env python3
"""
Test script for the MCP Agent Chat endpoint
"""
import requests
import json

# Test the MCP Agent endpoint
def test_mcp_agent():
    url = "http://localhost:3001/api/chat/message"
    
    # Test payload with a simple user message
    test_payload = {
        "userId": "test-user-123",
        "fullHistory": [
            {
                "role": "user",
                "parts": [
                    {
                        "text": "Hello, can you help me with my sales leads?"
                    }
                ]
            }
        ]
    }
    
    headers = {
        "Content-Type": "application/json"
    }
    
    try:
        print("Testing MCP Agent endpoint...")
        print(f"URL: {url}")
        print(f"Payload: {json.dumps(test_payload, indent=2)}")
        
        response = requests.post(url, json=test_payload, headers=headers, timeout=30)
        
        print(f"\nResponse Status: {response.status_code}")
        print(f"Response Headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            response_data = response.json()
            print(f"Response Data: {json.dumps(response_data, indent=2)}")
            print("\n✅ MCP Agent endpoint is working!")
        else:
            print(f"❌ Error: {response.status_code}")
            print(f"Response: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Connection error - make sure the server is running on port 3001")
    except Exception as e:
        print(f"❌ Error: {e}")

def test_health_endpoint():
    """Test the health endpoint to make sure server is running"""
    url = "http://localhost:3001/api/health"
    
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            print("✅ Health endpoint working")
            print(f"Health response: {response.json()}")
            return True
        else:
            print(f"❌ Health endpoint error: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Health endpoint error: {e}")
        return False

if __name__ == "__main__":
    print("=== Testing Sales Insights Agent MCP Implementation ===\n")
    
    # First test health endpoint
    if test_health_endpoint():
        print("\n" + "="*50)
        # Then test MCP agent
        test_mcp_agent()
    else:
        print("Server is not running or not accessible") 