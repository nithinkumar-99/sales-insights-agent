from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any, Literal, Union
from datetime import datetime
from enum import Enum

# --- Gemini Specific Schemas (mirroring GeminiContent, GeminiPart for clarity) ---

class ParsedGeminiToolCall(BaseModel):
    name: str
    args: Dict[str, Any]

class ParsedGeminiResponse(BaseModel):
    text: Optional[str] = None
    tool_calls: Optional[List[ParsedGeminiToolCall]] = None

class GLType(str, Enum):
    """Google Language Type enum for parameter schemas."""
    STRING = "STRING"
    INTEGER = "INTEGER"
    NUMBER = "NUMBER"
    BOOLEAN = "BOOLEAN"
    ARRAY = "ARRAY"
    OBJECT = "OBJECT"

class GeminiParameterProperty(BaseModel):
    type: GLType
    description: Optional[str] = None

class GeminiParameterSchema(BaseModel):
    type: GLType
    description: Optional[str] = None
    properties: Optional[Dict[str, GeminiParameterProperty]] = None
    required: Optional[List[str]] = None
    items: Optional['GeminiParameterSchema'] = None

class GeminiFunctionDeclaration(BaseModel):
    name: str
    description: str
    parameters: Optional[GeminiParameterSchema] = None

class GeminiTool(BaseModel):
    function_declarations: List[GeminiFunctionDeclaration]

class GeminiMessage(BaseModel):
    role: Literal['user', 'model', 'function']
    parts: List['GeminiPart']

class GeminiResponse(BaseModel):
    text: str
    tool_calls: List[Dict[str, Any]]
    parts: List['GeminiPart']
class GeminiFunctionCall(BaseModel):
    name: str
    args: Dict[str, Any]

class GeminiFunctionResponse(BaseModel):
    name: str
    response: Dict[str, Any]  # Typically {"content": <actual_tool_output>}

class GeminiPart(BaseModel):
    text: Optional[str] = None
    functionCall: Optional[GeminiFunctionCall] = None
    functionResponse: Optional[GeminiFunctionResponse] = None
    # inlineData: Optional[Dict[str, Any]] = None # For multimodal if needed later

class GeminiContent(BaseModel):
    role: Literal['user', 'model', 'function']  # 'function' is the role for tool responses
    parts: List[GeminiPart]

# --- Schemas for your MCP Tools & Data ---

# Lead Data (content part of an Insight or return from a tool)
class LeadSchemaContent(BaseModel):
    contact_name: Optional[str] = Field(None, description="Contact's full name")
    company_name: Optional[str] = Field(None, description="Company name")
    email: Optional[EmailStr] = Field(None, description="Contact's email address")
    phone: Optional[str] = Field(None, description="Contact's phone number")
    lead_score: Optional[int] = Field(None, description="Lead score (1-10)")
    contact_info: Optional[str] = Field(None, description="Additional contact information")
    next_steps: Optional[str] = Field(None, description="Suggested next steps")
    summary: Optional[str] = Field(None, description="A brief summary of the lead or interaction")
    source: Optional[str] = Field(None, description="Source of the lead")

class LeadSchema(BaseModel):
    id: str = Field(description="Unique ID of the lead insight")
    email_id: Optional[str] = Field(None, description="Associated email ID, if any")
    content: LeadSchemaContent
    created_at: datetime

# Action Item Data
class ActionItemSchemaContent(BaseModel):
    task_description: Optional[str] = Field(None, description="The described action item or task")
    priority_level: Optional[str] = Field('medium', description="Priority of the task (high/medium/low)")
    due_date: Optional[str] = Field(None, description="Suggested or parsed due date")
    contact_name: Optional[str] = Field(None, description="Contact associated with the task")
    estimated_time: Optional[str] = Field(None, description="Estimated time to complete")
    task: Optional[str] = Field(None, description="Alternative field for task description")
    description: Optional[str] = Field(None, description="Further details or context about the task")
    priority: Optional[Literal['high', 'medium', 'low']] = Field('medium', description="Priority of the task")
    assignee: Optional[str] = Field(None, description="Person or entity assigned to the task")

class ActionItemSchema(BaseModel):
    id: str = Field(description="Unique ID of the action item insight")
    email_id: Optional[str] = Field(None, description="Associated email ID, if any")
    content: ActionItemSchemaContent
    created_at: datetime

# Urgent Follow-up Data
class UrgentFollowupSchemaContent(BaseModel):
    reason_for_urgency: Optional[str] = Field(None, description="Why this email/thread is considered urgent")
    urgency_score: Optional[int] = Field(None, description="A numerical score for urgency (e.g., 1-10)")
    contact_name: Optional[str] = Field(None, description="Contact associated with the urgent item")
    follow_up_action: Optional[str] = Field(None, description="Suggested next action for the user")
    deadline: Optional[str] = Field(None, description="Any specific deadline mentioned")

class UrgentFollowupSchema(BaseModel):
    id: str = Field(description="Unique ID of the urgent follow-up insight")
    email_id: Optional[str] = Field(None, description="Associated email ID, if any")
    content: UrgentFollowupSchemaContent
    created_at: datetime

# --- Schemas for API Endpoints ---

# Request body for POST /api/chat/message
class ChatMessageRequest(BaseModel):
    userId: str  # Or UUID if you use UUIDs for users
    fullHistory: List[GeminiContent]
    threadId: Optional[str] = None  # For persistent threads later

# For the part of the response that might instruct frontend UI display
class FrontendDisplayInstruction(BaseModel):
    component_name: Literal['LeadListComponent', 'ActionItemListComponent', 'UrgentFollowupListComponent']  # Add more as needed
    data: Union[List[LeadSchema], List[ActionItemSchema], List[UrgentFollowupSchema], Dict[str, Any]]  # Data for the component

# Response body for POST /api/chat/message
class ChatMessageResponse(BaseModel):
    # This structure should match what the frontend 'chatAdapter.run' expects to return
    # to useLocalRuntime, which is essentially a GeminiContent object for the assistant's turn
    role: Literal['assistant']
    content: Optional[List[GeminiPart]] = None  # For text responses from Gemini
    tool_calls: Optional[List[GeminiPart]] = None  # For frontend UI tool calls (this is OUR convention for frontend)
                                             # Gemini itself uses `functionCall` inside a part.
                                             # We might need to decide if backend translates Gemini's functionCall intent
                                             # (after getting tool results and final summary) into this structure for frontend.
    conversationId: Optional[str] = None  # Or threadId
    # If backend decides to trigger a frontend UI component explicitly:
    display_instruction: Optional[FrontendDisplayInstruction] = None

# --- Additional Schemas for Lead Gen Buddy Frontend Compatibility ---

# Simple chat message for the new frontend
class SimpleChatRequest(BaseModel):
    message: str
    conversationHistory: Optional[List[Dict[str, str]]] = None

class SimpleChatResponse(BaseModel):
    response: str
    conversationId: Optional[str] = None

# Lead management schemas for CRUD operations
class LeadCreate(BaseModel):
    name: str
    email: EmailStr
    company: Optional[str] = None
    source: Optional[str] = None

class LeadUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    company: Optional[str] = None
    status: Optional[Literal['new', 'contacted', 'qualified', 'converted']] = None
    score: Optional[int] = None
    source: Optional[str] = None

class Lead(BaseModel):
    id: str
    name: str
    email: str
    company: Optional[str] = None
    score: Optional[int] = 0
    status: Literal['new', 'contacted', 'qualified', 'converted'] = 'new'
    lastContact: Optional[datetime] = None
    source: Optional[str] = None
    createdAt: datetime
    updatedAt: datetime

# Email intelligence schemas
class EmailSummary(BaseModel):
    id: str
    subject: str
    sender: str
    summary: str
    priority: Literal['high', 'medium', 'low']
    createdAt: datetime

class UrgentEmail(BaseModel):
    id: str
    subject: str
    sender: str
    urgencyReason: str
    urgencyScore: int
    createdAt: datetime 

# Conversation management schemas
class ConversationCreate(BaseModel):
    title: str
    userId: str

class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    is_archived: Optional[bool] = None

class MessageCreate(BaseModel):
    conversationId: str
    role: Literal['user', 'assistant', 'system']
    content: str
    metadata: Optional[Dict[str, Any]] = None

class Message(BaseModel):
    id: str
    conversationId: str
    role: Literal['user', 'assistant', 'system']
    content: str
    metadata: Dict[str, Any]
    createdAt: datetime

class Conversation(BaseModel):
    id: str
    userId: str
    title: str
    lastMessageAt: datetime
    createdAt: datetime
    updatedAt: datetime
    isArchived: bool
    messageCount: Optional[int] = None

class ConversationWithMessages(BaseModel):
    id: str
    userId: str
    title: str
    lastMessageAt: datetime
    createdAt: datetime
    updatedAt: datetime
    isArchived: bool
    messages: List[Message] 