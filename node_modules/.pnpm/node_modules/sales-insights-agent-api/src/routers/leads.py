from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional
from datetime import datetime
import uuid
import logging

from ..schemas import Lead, LeadCreate, LeadUpdate
from ..core.database import get_supabase_client
from supabase import Client as SupabaseClient

router = APIRouter(prefix="/api", tags=["Leads"])

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@router.get("/leads", response_model=List[Lead])
async def get_leads(
    status: Optional[str] = Query(None, description="Filter by lead status"),
    limit: int = Query(50, ge=1, le=100, description="Number of leads to return"),
    offset: int = Query(0, ge=0, description="Number of leads to skip"),
    supabase: SupabaseClient = Depends(get_supabase_client)
):
    """
    Get all leads with optional filtering
    """
    try:
        query = supabase.table('leads').select('*').order('created_at', desc=True).range(offset, offset + limit - 1)
        
        if status:
            query = query.eq('status', status)
        
        result = query.execute()
        
        if result.data is None:
            return []
        
        # Transform database results to match frontend interface
        leads = []
        for lead_data in result.data:
            lead = Lead(
                id=lead_data['id'],
                name=lead_data['name'],
                email=lead_data['email'],
                company=lead_data.get('company'),
                score=lead_data.get('score', 0),
                status=lead_data['status'],
                lastContact=datetime.fromisoformat(lead_data['last_contact']) if lead_data.get('last_contact') else None,
                source=lead_data.get('source'),
                createdAt=datetime.fromisoformat(lead_data['created_at']),
                updatedAt=datetime.fromisoformat(lead_data['updated_at'])
            )
            leads.append(lead)
        
        return leads
        
    except Exception as e:
        logger.error(f"Error fetching leads: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch leads")

@router.get("/leads/new", response_model=List[Lead])
async def get_new_leads(
    supabase: SupabaseClient = Depends(get_supabase_client)
):
    """
    Get new leads (convenience endpoint)
    """
    try:
        result = supabase.table('leads').select('*').eq('status', 'new').order('created_at', desc=True).limit(20).execute()
        
        if result.data is None:
            return []
        
        leads = []
        for lead_data in result.data:
            lead = Lead(
                id=lead_data['id'],
                name=lead_data['name'],
                email=lead_data['email'],
                company=lead_data.get('company'),
                score=lead_data.get('score', 0),
                status=lead_data['status'],
                lastContact=datetime.fromisoformat(lead_data['last_contact']) if lead_data.get('last_contact') else None,
                source=lead_data.get('source'),
                createdAt=datetime.fromisoformat(lead_data['created_at']),
                updatedAt=datetime.fromisoformat(lead_data['updated_at'])
            )
            leads.append(lead)
        
        return leads
        
    except Exception as e:
        logger.error(f"Error fetching new leads: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch new leads")

@router.post("/leads", response_model=Lead, status_code=201)
async def create_lead(
    lead_data: LeadCreate,
    supabase: SupabaseClient = Depends(get_supabase_client)
):
    """
    Create a new lead
    """
    try:
        new_lead = {
            'id': str(uuid.uuid4()),
            'name': lead_data.name,
            'email': lead_data.email,
            'company': lead_data.company,
            'source': lead_data.source,
            'status': 'new',
            'score': 0,
            'created_at': datetime.utcnow().isoformat(),
            'updated_at': datetime.utcnow().isoformat()
        }
        
        result = supabase.table('leads').insert(new_lead).execute()
        
        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create lead")
        
        lead_data = result.data[0]
        return Lead(
            id=lead_data['id'],
            name=lead_data['name'],
            email=lead_data['email'],
            company=lead_data.get('company'),
            score=lead_data.get('score', 0),
            status=lead_data['status'],
            lastContact=datetime.fromisoformat(lead_data['last_contact']) if lead_data.get('last_contact') else None,
            source=lead_data.get('source'),
            createdAt=datetime.fromisoformat(lead_data['created_at']),
            updatedAt=datetime.fromisoformat(lead_data['updated_at'])
        )
        
    except Exception as e:
        logger.error(f"Error creating lead: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create lead")

@router.put("/leads/{lead_id}", response_model=Lead)
async def update_lead(
    lead_id: str,
    lead_updates: LeadUpdate,
    supabase: SupabaseClient = Depends(get_supabase_client)
):
    """
    Update a lead
    """
    try:
        # Prepare update data
        update_data = {
            'updated_at': datetime.utcnow().isoformat()
        }
        
        # Only include fields that are not None
        if lead_updates.name is not None:
            update_data['name'] = lead_updates.name
        if lead_updates.email is not None:
            update_data['email'] = lead_updates.email
        if lead_updates.company is not None:
            update_data['company'] = lead_updates.company
        if lead_updates.status is not None:
            update_data['status'] = lead_updates.status
        if lead_updates.score is not None:
            update_data['score'] = lead_updates.score
        if lead_updates.source is not None:
            update_data['source'] = lead_updates.source
        
        result = supabase.table('leads').update(update_data).eq('id', lead_id).execute()
        
        if not result.data:
            raise HTTPException(status_code=404, detail="Lead not found")
        
        lead_data = result.data[0]
        return Lead(
            id=lead_data['id'],
            name=lead_data['name'],
            email=lead_data['email'],
            company=lead_data.get('company'),
            score=lead_data.get('score', 0),
            status=lead_data['status'],
            lastContact=datetime.fromisoformat(lead_data['last_contact']) if lead_data.get('last_contact') else None,
            source=lead_data.get('source'),
            createdAt=datetime.fromisoformat(lead_data['created_at']),
            updatedAt=datetime.fromisoformat(lead_data['updated_at'])
        )
        
    except Exception as e:
        logger.error(f"Error updating lead: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update lead")

@router.delete("/leads/{lead_id}", status_code=204)
async def delete_lead(
    lead_id: str,
    supabase: SupabaseClient = Depends(get_supabase_client)
):
    """
    Delete a lead
    """
    try:
        result = supabase.table('leads').delete().eq('id', lead_id).execute()
        
        if not result.data:
            raise HTTPException(status_code=404, detail="Lead not found")
        
        return None
        
    except Exception as e:
        logger.error(f"Error deleting lead: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete lead") 