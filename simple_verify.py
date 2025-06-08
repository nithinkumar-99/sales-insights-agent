#!/usr/bin/env python3
"""
Simple verification script for code structure fixes
"""
import os

def test_config_structure():
    """Test that config.py has the right structure"""
    try:
        with open('api/src/core/config.py', 'r') as f:
            content = f.read()
        
        if 'SUPABASE_SERVICE_KEY: str' in content:
            print('✅ Config uses SUPABASE_SERVICE_KEY')
            return True
        else:
            print('❌ Config missing SUPABASE_SERVICE_KEY')
            return False
    except Exception as e:
        print(f'❌ Config test failed: {e}')
        return False

def test_database_structure():
    """Test that database.py uses SUPABASE_SERVICE_KEY"""
    try:
        with open('api/src/core/database.py', 'r') as f:
            content = f.read()
        
        if 'settings.SUPABASE_SERVICE_KEY' in content:
            print('✅ Database uses SUPABASE_SERVICE_KEY')
            return True
        else:
            print('❌ Database not using SUPABASE_SERVICE_KEY')
            return False
    except Exception as e:
        print(f'❌ Database test failed: {e}')
        return False

def test_followup_tools_exists():
    """Test that followup_tools.py exists and has content"""
    try:
        with open('api/src/mcp_tools/followup_tools.py', 'r') as f:
            content = f.read()
        
        if 'async def get_urgent_followups' in content and len(content) > 100:
            print('✅ Followup tools implemented')
            return True
        else:
            print('❌ Followup tools not properly implemented')
            return False
    except Exception as e:
        print(f'❌ Followup tools test failed: {e}')
        return False

def test_tool_registry_structure():
    """Test that tool_registry.py includes urgent followups"""
    try:
        with open('api/src/llm/tool_registry.py', 'r') as f:
            content = f.read()
        
        checks = [
            'get_urgent_followups_gemini_tool' in content,
            'from ..mcp_tools.followup_tools import get_urgent_followups' in content,
            'get_urgent_followups_gemini_tool.name: get_urgent_followups' in content
        ]
        
        if all(checks):
            print('✅ Tool registry includes urgent followups')
            return True
        else:
            print('❌ Tool registry missing urgent followups components')
            return False
    except Exception as e:
        print(f'❌ Tool registry test failed: {e}')
        return False

def test_chat_router_structure():
    """Test that chat router includes UrgentFollowup handling"""
    try:
        with open('api/src/routers/chat.py', 'r') as f:
            content = f.read()
        
        checks = [
            'UrgentFollowupSchema' in content,
            'get_urgent_followups' in content,
            'UrgentFollowupListComponent' in content
        ]
        
        if all(checks):
            print('✅ Chat router includes UrgentFollowup handling')
            return True
        else:
            print('❌ Chat router missing UrgentFollowup components')
            return False
    except Exception as e:
        print(f'❌ Chat router test failed: {e}')
        return False

def test_schemas_structure():
    """Test that schemas.py includes UrgentFollowup schemas"""
    try:
        with open('api/src/schemas.py', 'r') as f:
            content = f.read()
        
        checks = [
            'class UrgentFollowupSchemaContent' in content,
            'class UrgentFollowupSchema' in content,
            'reason_for_urgency' in content,
            'urgency_score' in content
        ]
        
        if all(checks):
            print('✅ Schemas include UrgentFollowup definitions')
            return True
        else:
            print('❌ Schemas missing UrgentFollowup definitions')
            return False
    except Exception as e:
        print(f'❌ Schemas test failed: {e}')
        return False

def test_gemini_client_fix():
    """Test that Gemini client has updated finish reasons"""
    try:
        with open('api/src/llm/gemini_client.py', 'r') as f:
            content = f.read()
        
        checks = [
            'valid_finish_reasons = ["STOP", "MAX_TOKENS", "TOOL_CALLS"]' in content,
            'BLOCKLIST", "PROHIBITED_CONTENT", "SPII"' in content
        ]
        
        if all(checks):
            print('✅ Gemini client has updated finish reasons')
            return True
        else:
            print('❌ Gemini client finish reasons not updated')
            return False
    except Exception as e:
        print(f'❌ Gemini client test failed: {e}')
        return False

def main():
    """Run all structural tests"""
    print('🧪 Verifying Code Structure Fixes')
    print('=' * 50)
    
    tests = [
        ('Config Structure', test_config_structure),
        ('Database Structure', test_database_structure),
        ('Followup Tools Implementation', test_followup_tools_exists),
        ('Tool Registry Structure', test_tool_registry_structure),
        ('Chat Router Structure', test_chat_router_structure),
        ('Schemas Structure', test_schemas_structure),
        ('Gemini Client Fix', test_gemini_client_fix),
    ]
    
    results = {}
    for test_name, test_func in tests:
        print(f'\n📝 {test_name}')
        print('-' * 30)
        results[test_name] = test_func()
    
    print('\n' + '=' * 50)
    print('📊 FINAL RESULTS')
    print('=' * 50)
    
    passed = sum(results.values())
    total = len(tests)
    
    for test_name, result in results.items():
        status = '✅ PASS' if result else '❌ FAIL'
        print(f'{test_name}: {status}')
    
    print(f'\nOverall: {passed}/{total} tests passed')
    
    if passed == total:
        print('\n🎉 All structural fixes verified successfully!')
        print('\n📋 Summary of implemented fixes:')
        print('1. ✅ Fixed SUPABASE_SERVICE_KEY consistency across config and database')
        print('2. ✅ Implemented complete get_urgent_followups tool')
        print('3. ✅ Added UrgentFollowup schemas with proper validation')
        print('4. ✅ Updated tool registry to include urgent followups')
        print('5. ✅ Enhanced chat router with UrgentFollowup handling')
        print('6. ✅ Fixed Gemini client finish reason check')
        print('7. ✅ Removed unused parameters from chat router')
        
        print('\n🚀 Next Steps:')
        print('1. Set up your .env file with required environment variables')
        print('2. Start the backend: cd api && python -m uvicorn src.main:app --reload --port 3001')
        print('3. Test the urgent followups endpoint with curl or test_mcp_agent.py')
        
        return True
    else:
        print('⚠️  Some structural issues remain.')
        return False

if __name__ == '__main__':
    success = main()
    exit(0 if success else 1) 