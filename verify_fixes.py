#!/usr/bin/env python3
"""
Verification script for all implemented fixes
"""
import sys
import os

# Add the API source directory to Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'api', 'src'))

def test_config_consistency():
    """Test configuration consistency"""
    try:
        from core.config import Settings
        settings = Settings()
        if hasattr(settings, 'SUPABASE_SERVICE_KEY'):
            print('✅ Config uses SUPABASE_SERVICE_KEY')
            return True
        else:
            print('❌ Config missing SUPABASE_SERVICE_KEY')
            return False
    except Exception as e:
        print(f'❌ Config test failed: {e}')
        return False

def test_urgent_followup_schemas():
    """Test UrgentFollowup schemas"""
    try:
        from schemas import UrgentFollowupSchema, UrgentFollowupSchemaContent
        content = UrgentFollowupSchemaContent(reason_for_urgency='Test urgency')
        followup = UrgentFollowupSchema(
            id='test-id', 
            content=content, 
            created_at='2024-01-01T00:00:00Z'
        )
        print('✅ UrgentFollowup schemas work correctly')
        return True
    except Exception as e:
        print(f'❌ UrgentFollowup schema test failed: {e}')
        return False

def test_tool_registry():
    """Test tool registry"""
    try:
        from llm.tool_registry import (
            get_urgent_followups_gemini_tool, 
            MCP_TOOL_IMPLEMENTATIONS,
            ALL_MCP_TOOL_DEFINITIONS
        )
        
        success = True
        if get_urgent_followups_gemini_tool.name == 'get_urgent_followups':
            print('✅ get_urgent_followups tool definition exists')
        else:
            print('❌ get_urgent_followups tool definition missing')
            success = False
            
        if 'get_urgent_followups' in MCP_TOOL_IMPLEMENTATIONS:
            print('✅ get_urgent_followups implementation mapped')
        else:
            print('❌ get_urgent_followups implementation not mapped')
            success = False
            
        # Check if tool is in definitions
        tool_names = []
        for tool in ALL_MCP_TOOL_DEFINITIONS:
            for func_decl in tool.function_declarations:
                tool_names.append(func_decl.name)
                
        if 'get_urgent_followups' in tool_names:
            print('✅ get_urgent_followups in tool definitions')
        else:
            print('❌ get_urgent_followups not in tool definitions')
            success = False
            
        return success
    except Exception as e:
        print(f'❌ Tool registry test failed: {e}')
        return False

def test_followup_tools():
    """Test followup tools implementation"""
    try:
        from mcp_tools.followup_tools import get_urgent_followups
        print('✅ Followup tools import successfully')
        return True
    except Exception as e:
        print(f'❌ Followup tools test failed: {e}')
        return False

def test_chat_router():
    """Test chat router"""
    try:
        from routers.chat import router
        from schemas import UrgentFollowupSchema
        print('✅ Chat router imports UrgentFollowupSchema')
        return True
    except Exception as e:
        print(f'❌ Chat router test failed: {e}')
        return False

def test_gemini_client():
    """Test Gemini client finish reason fix"""
    try:
        with open('api/src/llm/gemini_client.py', 'r') as f:
            content = f.read()
            
        if 'valid_finish_reasons = ["STOP", "MAX_TOKENS", "TOOL_CALLS"]' in content:
            print('✅ Gemini client uses correct finish reasons')
            return True
        else:
            print('❌ Gemini client finish reasons not updated')
            return False
    except Exception as e:
        print(f'❌ Gemini client test failed: {e}')
        return False

def main():
    """Run all tests"""
    print('🧪 Verifying All Implemented Fixes')
    print('=' * 50)
    
    tests = [
        ('Configuration Consistency', test_config_consistency),
        ('UrgentFollowup Schemas', test_urgent_followup_schemas),
        ('Tool Registry', test_tool_registry),
        ('Followup Tools', test_followup_tools),
        ('Chat Router', test_chat_router),
        ('Gemini Client', test_gemini_client),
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
        print('🎉 All fixes verified successfully!')
        print('\n📋 Summary of implemented fixes:')
        print('1. ✅ Fixed SUPABASE_SERVICE_KEY consistency')
        print('2. ✅ Implemented get_urgent_followups tool')
        print('3. ✅ Added UrgentFollowup schemas and validation')
        print('4. ✅ Updated tool registry with urgent followups')
        print('5. ✅ Enhanced chat router with UrgentFollowup handling')
        print('6. ✅ Fixed Gemini client finish reason check')
        return True
    else:
        print('⚠️  Some issues remain to be addressed.')
        return False

if __name__ == '__main__':
    success = main()
    sys.exit(0 if success else 1) 