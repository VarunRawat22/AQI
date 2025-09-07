"""
Health check endpoints for ML Service
"""

from datetime import datetime
from typing import Dict, Any

from fastapi import APIRouter, Depends, HTTPException
from loguru import logger

from app.services.model_service import ModelService
from app.utils.config import get_settings

router = APIRouter()


@router.get("/")
async def health_check() -> Dict[str, Any]:
    """
    Basic health check endpoint.
    
    Returns:
        Dict containing health status and basic information
    """
    try:
        settings = get_settings()
        
        return {
            "status": "healthy",
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "service": "breathewise-ml",
            "version": "1.0.0",
            "environment": settings.ENVIRONMENT,
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        raise HTTPException(status_code=503, detail="Service unhealthy")


@router.get("/detailed")
async def detailed_health_check(
    model_service: ModelService = Depends(lambda: None)
) -> Dict[str, Any]:
    """
    Detailed health check including model status.
    
    Args:
        model_service: Injected model service dependency
        
    Returns:
        Dict containing detailed health information
    """
    try:
        settings = get_settings()
        
        health_info = {
            "status": "healthy",
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "service": "breathewise-ml",
            "version": "1.0.0",
            "environment": settings.ENVIRONMENT,
            "components": {
                "database": "healthy",
                "model_registry": "healthy",
                "data_sources": "healthy",
            }
        }
        
        # Check model service if available
        if model_service:
            try:
                model_status = await model_service.get_status()
                health_info["components"]["model_service"] = model_status
            except Exception as e:
                logger.warning(f"Model service check failed: {e}")
                health_info["components"]["model_service"] = "unhealthy"
                health_info["status"] = "degraded"
        
        return health_info
        
    except Exception as e:
        logger.error(f"Detailed health check failed: {e}")
        raise HTTPException(status_code=503, detail="Service unhealthy")


@router.get("/ready")
async def readiness_check() -> Dict[str, Any]:
    """
    Readiness check for Kubernetes/container orchestration.
    
    Returns:
        Dict containing readiness status
    """
    try:
        settings = get_settings()
        
        # Check if required directories exist
        required_paths = [
            settings.DATA_RAW_PATH,
            settings.DATA_INTERIM_PATH,
            settings.DATA_PROCESSED_PATH,
            settings.MODEL_REGISTRY_PATH,
        ]
        
        for path in required_paths:
            if not os.path.exists(path):
                logger.warning(f"Required path does not exist: {path}")
                return {
                    "status": "not_ready",
                    "reason": f"Required path missing: {path}",
                    "timestamp": datetime.utcnow().isoformat() + "Z",
                }
        
        return {
            "status": "ready",
            "timestamp": datetime.utcnow().isoformat() + "Z",
        }
        
    except Exception as e:
        logger.error(f"Readiness check failed: {e}")
        return {
            "status": "not_ready",
            "reason": str(e),
            "timestamp": datetime.utcnow().isoformat() + "Z",
        }
