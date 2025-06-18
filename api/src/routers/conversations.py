from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from datetime import datetime
import uuid

from ..schemas import (
    Conversation, ConversationCreate, ConversationUpdate, ConversationWithMessages,
    Message, MessageCreate
)
from ..core.database import get_supabase_client

router = APIRouter(prefix="/api/conversations", tags=["conversations"])

@router.get("/", response_model=List[Conversation])
async def get_conversations(
    user_id: str,
    supabase=Depends(get_supabase_client)
):
    """Get all conversations for a user"""
    try:
        result = supabase.table("conversation_summary").select("*").eq("user_id", user_id).order("last_message_at", desc=True).execute()
        
        conversations = []
        for row in result.data:
            conversations.append(Conversation(
                id=row["id"],
                userId=row["user_id"],
                title=row["title"],
                lastMessageAt=row["last_message_at"],
                createdAt=row["created_at"],
                updatedAt=row["updated_at"],
                isArchived=False,  # Default to false since we removed this field
                messageCount=row["message_count"]
            ))
        
        return conversations
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch conversations: {str(e)}")

@router.post("/", response_model=Conversation)
async def create_conversation(
    conversation: ConversationCreate,
    supabase=Depends(get_supabase_client)
):
    """Create a new conversation"""
    try:
        conversation_id = str(uuid.uuid4())
        
        result = supabase.table("conversations").insert({
            "id": conversation_id,
            "user_id": conversation.userId,
            "title": conversation.title,
            "last_message_at": datetime.utcnow().isoformat(),
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }).execute()
        
        if not result.data:
            raise HTTPException(status_code=400, detail="Failed to create conversation")
        
        row = result.data[0]
        return Conversation(
            id=row["id"],
            userId=row["user_id"],
            title=row["title"],
            lastMessageAt=row["last_message_at"],
            createdAt=row["created_at"],
            updatedAt=row["updated_at"],
            isArchived=False,
            messageCount=0
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create conversation: {str(e)}")

@router.get("/{conversation_id}", response_model=ConversationWithMessages)
async def get_conversation(
    conversation_id: str,
    user_id: str,
    supabase=Depends(get_supabase_client)
):
    """Get a specific conversation with its messages"""
    try:
        # Get conversation
        conv_result = supabase.table("conversations").select("*").eq("id", conversation_id).eq("user_id", user_id).execute()
        
        if not conv_result.data:
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        conversation = conv_result.data[0]
        
        # Get messages
        msg_result = supabase.table("messages").select("*").eq("conversation_id", conversation_id).order("created_at").execute()
        
        messages = []
        for msg in msg_result.data:
            messages.append(Message(
                id=msg["id"],
                conversationId=msg["conversation_id"],
                role=msg["role"],
                content=msg["content"],
                metadata={},  # Our new schema doesn't have metadata
                createdAt=msg["created_at"]
            ))
        
        return ConversationWithMessages(
            id=conversation["id"],
            userId=conversation["user_id"],
            title=conversation["title"],
            lastMessageAt=conversation["last_message_at"],
            createdAt=conversation["created_at"],
            updatedAt=conversation["updated_at"],
            isArchived=False,  # Default to false since we removed this field
            messages=messages
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch conversation: {str(e)}")

@router.put("/{conversation_id}", response_model=Conversation)
async def update_conversation(
    conversation_id: str,
    user_id: str,
    update_data: ConversationUpdate,
    supabase=Depends(get_supabase_client)
):
    """Update a conversation"""
    try:
        update_dict = {}
        if update_data.title is not None:
            update_dict["title"] = update_data.title
        # Remove is_archived since it's not in our new schema
        
        if not update_dict:
            raise HTTPException(status_code=400, detail="No update data provided")
        
        update_dict["updated_at"] = datetime.utcnow().isoformat()
        
        result = supabase.table("conversations").update(update_dict).eq("id", conversation_id).eq("user_id", user_id).execute()
        
        if not result.data:
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        row = result.data[0]
        return Conversation(
            id=row["id"],
            userId=row["user_id"],
            title=row["title"],
            lastMessageAt=row["last_message_at"],
            createdAt=row["created_at"],
            updatedAt=row["updated_at"],
            isArchived=False
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update conversation: {str(e)}")

@router.delete("/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    user_id: str,
    supabase=Depends(get_supabase_client)
):
    """Delete a conversation and all its messages"""
    try:
        print(f"Attempting to delete conversation {conversation_id} for user {user_id}")
        
        # First check if conversation exists
        check_result = supabase.table("conversations").select("id").eq("id", conversation_id).eq("user_id", user_id).execute()
        if not check_result.data:
            print(f"Conversation {conversation_id} not found for user {user_id}")
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        # Delete messages first (due to foreign key constraint)
        messages_result = supabase.table("messages").delete().eq("conversation_id", conversation_id).execute()
        print(f"Deleted {len(messages_result.data) if messages_result.data else 0} messages for conversation {conversation_id}")
        
        # Delete conversation
        result = supabase.table("conversations").delete().eq("id", conversation_id).eq("user_id", user_id).execute()
        print(f"Deleted conversation {conversation_id}: {len(result.data) if result.data else 0} rows affected")
        
        if not result.data:
            raise HTTPException(status_code=404, detail="Conversation not found or already deleted")
        
        return {"message": "Conversation deleted successfully", "deleted_conversation_id": conversation_id}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting conversation {conversation_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to delete conversation: {str(e)}")

@router.post("/{conversation_id}/messages", response_model=Message)
async def add_message(
    conversation_id: str,
    user_id: str,
    message: MessageCreate,
    supabase=Depends(get_supabase_client)
):
    """Add a message to a conversation"""
    try:
        # Verify conversation exists and belongs to user
        conv_result = supabase.table("conversations").select("id").eq("id", conversation_id).eq("user_id", user_id).execute()
        
        if not conv_result.data:
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        message_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        # Insert message
        msg_result = supabase.table("messages").insert({
            "id": message_id,
            "conversation_id": conversation_id,
            "role": message.role,
            "content": message.content,
            "created_at": now
        }).execute()
        
        if not msg_result.data:
            raise HTTPException(status_code=400, detail="Failed to add message")
        
        # Update conversation last_message_at
        supabase.table("conversations").update({
            "last_message_at": now,
            "updated_at": now
        }).eq("id", conversation_id).execute()
        
        msg = msg_result.data[0]
        return Message(
            id=msg["id"],
            conversationId=msg["conversation_id"],
            role=msg["role"],
            content=msg["content"],
            metadata={},
            createdAt=msg["created_at"]
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to add message: {str(e)}") 