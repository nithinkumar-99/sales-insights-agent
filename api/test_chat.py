import asyncio
import aiohttp
import json

async def test_chat():
    url = 'http://localhost:8000/api/chat/message'
    data = {
        'message': 'Hello, can you help me with my sales insights?',
        'userId': 'test-user-123',
        'threadId': 'test-conv-456',
        'fullHistory': []
    }
    
    async with aiohttp.ClientSession() as session:
        async with session.post(url, json=data) as response:
            if response.status == 200:
                result = await response.json()
                print('✅ Success!')
                print(f'Response: {result}')
            else:
                text = await response.text()
                print(f'❌ Error {response.status}: {text}')

if __name__ == "__main__":
    asyncio.run(test_chat()) 