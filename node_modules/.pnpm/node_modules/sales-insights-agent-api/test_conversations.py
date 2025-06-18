import requests
import json
import time

API_BASE = 'http://localhost:8000'
USER_ID = '0fd1c464-815f-40c4-ace8-bd8a69c242d2'

def test_conversation_flow():
    print("🧪 Testing Conversation Flow")
    print("=" * 50)
    
    # 1. Create a new conversation
    print("1. Creating new conversation...")
    create_response = requests.post(f'{API_BASE}/api/conversations/', json={
        'title': 'Test Conversation',
        'userId': USER_ID
    })
    
    if create_response.status_code == 200:
        conversation = create_response.json()
        conv_id = conversation['id']
        print(f"   ✅ Created conversation: {conv_id}")
        print(f"   Title: {conversation['title']}")
    else:
        print(f"   ❌ Failed to create conversation: {create_response.status_code}")
        print(f"   Error: {create_response.text}")
        return
    
    # 2. Add a user message
    print("\n2. Adding user message...")
    msg1_response = requests.post(
        f'{API_BASE}/api/conversations/{conv_id}/messages?user_id={USER_ID}',
        json={
            'conversationId': conv_id,
            'role': 'user',
            'content': 'Hello, can you help me with my sales insights?',
            'metadata': {}
        }
    )
    
    if msg1_response.status_code == 200:
        msg1 = msg1_response.json()
        print(f"   ✅ Added user message: {msg1['id']}")
    else:
        print(f"   ❌ Failed to add user message: {msg1_response.status_code}")
        print(f"   Error: {msg1_response.text}")
    
    # 3. Add an assistant message
    print("\n3. Adding assistant message...")
    msg2_response = requests.post(
        f'{API_BASE}/api/conversations/{conv_id}/messages?user_id={USER_ID}',
        json={
            'conversationId': conv_id,
            'role': 'assistant',
            'content': 'Hello! I\'d be happy to help you with your sales insights. I can help you track leads, manage follow-ups, and analyze your sales data.',
            'metadata': {}
        }
    )
    
    if msg2_response.status_code == 200:
        msg2 = msg2_response.json()
        print(f"   ✅ Added assistant message: {msg2['id']}")
    else:
        print(f"   ❌ Failed to add assistant message: {msg2_response.status_code}")
        print(f"   Error: {msg2_response.text}")
    
    # 4. Test chat endpoint
    print("\n4. Testing chat endpoint...")
    chat_response = requests.post(f'{API_BASE}/api/chat/message', json={
        'message': 'What are my top action items today?',
        'userId': USER_ID,
        'threadId': conv_id,
        'fullHistory': [
            {
                'role': 'user',
                'parts': [{'text': 'Hello, can you help me with my sales insights?'}]
            },
            {
                'role': 'model',
                'parts': [{'text': 'Hello! I\'d be happy to help you with your sales insights. I can help you track leads, manage follow-ups, and analyze your sales data.'}]
            },
            {
                'role': 'user',
                'parts': [{'text': 'What are my top action items today?'}]
            }
        ]
    })
    
    if chat_response.status_code == 200:
        chat_result = chat_response.json()
        print(f"   ✅ Chat response received")
        content = chat_result.get('content', [])
        if content and content[0].get('text'):
            response_text = content[0]['text'][:100] + "..." if len(content[0]['text']) > 100 else content[0]['text']
            print(f"   Response: {response_text}")
    else:
        print(f"   ❌ Chat failed: {chat_response.status_code}")
        print(f"   Error: {chat_response.text}")
    
    # 5. Check conversation messages
    print("\n5. Checking conversation messages...")
    conv_response = requests.get(f'{API_BASE}/api/conversations/{conv_id}?user_id={USER_ID}')
    
    if conv_response.status_code == 200:
        conv_data = conv_response.json()
        messages = conv_data.get('messages', [])
        print(f"   ✅ Conversation has {len(messages)} messages")
        for i, msg in enumerate(messages):
            print(f"   {i+1}. {msg['role']}: {msg['content'][:50]}...")
    else:
        print(f"   ❌ Failed to get conversation: {conv_response.status_code}")
    
    print("\n" + "=" * 50)
    print("✅ Conversation flow test complete")

if __name__ == "__main__":
    test_conversation_flow() 