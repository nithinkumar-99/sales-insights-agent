# Legacy config file - imports from core.config for compatibility
from .core.config import settings, get_settings

# Re-export for backward compatibility
__all__ = ['settings', 'get_settings'] 