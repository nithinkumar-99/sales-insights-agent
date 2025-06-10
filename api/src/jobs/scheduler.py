# api/src/jobs/scheduler.py
import asyncio
import logging
from datetime import datetime
from typing import Optional
import threading
import time

try:
    from .insight_generator import run_insight_generation
    from ..core.config import settings
except ImportError:
    import sys
    import os
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
    from jobs.insight_generator import run_insight_generation
    from core.config import settings

logger = logging.getLogger(__name__)

class InsightScheduler:
    def __init__(self, interval_minutes: int = 30):
        self.interval_minutes = interval_minutes
        self.running = False
        self.thread: Optional[threading.Thread] = None
        
    def start(self):
        """Start the scheduler."""
        if self.running:
            logger.warning("Scheduler is already running")
            return
            
        self.running = True
        self.thread = threading.Thread(target=self._run_scheduler, daemon=True)
        self.thread.start()
        logger.info(f"Insight scheduler started with {self.interval_minutes} minute intervals")
        
        # Don't run immediately on startup to avoid event loop conflicts
        # The scheduler will run after the first interval
        logger.info("Initial insight generation will run after the first interval")
    
    def stop(self):
        """Stop the scheduler."""
        self.running = False
        if self.thread:
            self.thread.join(timeout=5)
        logger.info("Insight scheduler stopped")
    
    def _run_scheduler(self):
        """Internal scheduler loop."""
        while self.running:
            try:
                # Wait for the interval
                for _ in range(self.interval_minutes * 60):  # Convert minutes to seconds
                    if not self.running:
                        break
                    time.sleep(1)
                
                if self.running:
                    # Run insight generation in a new event loop
                    try:
                        loop = asyncio.new_event_loop()
                        asyncio.set_event_loop(loop)
                        loop.run_until_complete(self._run_insight_generation_safe())
                        loop.close()
                    except Exception as e:
                        logger.error(f"Error running insight generation: {e}")
                    
            except Exception as e:
                logger.error(f"Error in scheduler loop: {e}")
                time.sleep(60)  # Wait 1 minute before retrying
    
    async def _run_insight_generation_safe(self):
        """Safely run insight generation with error handling."""
        try:
            logger.info("Running scheduled insight generation")
            results = await run_insight_generation()
            logger.info(f"Scheduled insight generation completed: {results}")
        except Exception as e:
            logger.error(f"Error in scheduled insight generation: {e}")

# Global scheduler instance
_scheduler: Optional[InsightScheduler] = None

def start_insight_scheduler(interval_minutes: int = 30):
    """Start the global insight scheduler."""
    global _scheduler
    
    if _scheduler is not None:
        logger.warning("Scheduler already exists, stopping previous instance")
        _scheduler.stop()
    
    _scheduler = InsightScheduler(interval_minutes)
    _scheduler.start()
    return _scheduler

def stop_insight_scheduler():
    """Stop the global insight scheduler."""
    global _scheduler
    
    if _scheduler is not None:
        _scheduler.stop()
        _scheduler = None

def get_scheduler() -> Optional[InsightScheduler]:
    """Get the current scheduler instance."""
    return _scheduler 