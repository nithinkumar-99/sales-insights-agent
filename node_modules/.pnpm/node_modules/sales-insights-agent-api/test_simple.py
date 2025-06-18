import requests
import json

def test_api():
    url = 'http://localhost:8000/api/chat/message'
    data = {
        'message': 'Hello! Can you help me with my sales insights?',
        'userId': 'test-user-123',
        'threadId': 'test-conv-456',
        'fullHistory': []
    }
    
    try:
        response = requests.post(url, json=data, timeout=30)
        if response.status_code == 200:
            result = response.json()
            print('✅ API Test Successful!')
            print(f'Response: {json.dumps(result, indent=2)}')
            return True
        else:
            print(f'❌ API Error {response.status_code}: {response.text}')
            return False
    except requests.exceptions.RequestException as e:
        print(f'❌ Connection Error: {e}')
        return False

if __name__ == "__main__":
    test_api() 