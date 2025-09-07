"""
Prediction endpoints for ML Service
"""

from datetime import datetime
from typing import List, Dict, Any, Optional

from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel, Field
from loguru import logger

from app.services.model_service import ModelService
from app.utils.config import get_settings

router = APIRouter()


class PredictionRequest(BaseModel):
    """Request model for prediction endpoint."""
    
    city: str = Field(..., description="City name for prediction", min_length=2, max_length=50)
    horizons: List[int] = Field(
        default=[6, 12, 24], 
        description="Prediction horizons in hours",
        min_items=1,
        max_items=10
    )
    
    class Config:
        schema_extra = {
            "example": {
                "city": "Delhi",
                "horizons": [6, 12, 24]
            }
        }


class PredictionResponse(BaseModel):
    """Response model for prediction endpoint."""
    
    city: str
    predictions: List[Dict[str, Any]]
    model_info: Dict[str, Any]
    timestamp: str
    confidence: float


@router.post("/", response_model=PredictionResponse)
async def predict_aqi(
    request: PredictionRequest,
    model_service: ModelService = Depends(lambda: None)
) -> PredictionResponse:
    """
    Predict air quality for a given city and time horizons.
    
    Args:
        request: Prediction request containing city and horizons
        model_service: Injected model service dependency
        
    Returns:
        PredictionResponse containing predictions and model info
    """
    try:
        if not model_service:
            raise HTTPException(
                status_code=503, 
                detail="Model service not available"
            )
        
        logger.info(f"Prediction request for {request.city} with horizons {request.horizons}")
        
        # Get predictions from model service
        predictions = await model_service.predict(
            city=request.city,
            horizons=request.horizons
        )
        
        # Get model information
        model_info = await model_service.get_model_info()
        
        # Calculate overall confidence
        confidence = sum(p.get('confidence', 0) for p in predictions) / len(predictions) if predictions else 0
        
        response = PredictionResponse(
            city=request.city,
            predictions=predictions,
            model_info=model_info,
            timestamp=datetime.utcnow().isoformat() + "Z",
            confidence=confidence
        )
        
        logger.info(f"Prediction completed for {request.city}")
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Prediction failed for {request.city}: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )


@router.get("/cities")
async def get_available_cities() -> Dict[str, List[str]]:
    """
    Get list of cities with available models.
    
    Returns:
        Dict containing available cities
    """
    try:
        # This would typically query the model registry
        # For now, return a static list
        cities = [
            "Delhi", "Mumbai", "Bangalore", "Chennai", "Kolkata",
            "Hyderabad", "Pune", "Ahmedabad", "Jaipur", "Lucknow"
        ]
        
        return {
            "cities": cities,
            "count": len(cities),
            "timestamp": datetime.utcnow().isoformat() + "Z"
        }
        
    except Exception as e:
        logger.error(f"Failed to get available cities: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve available cities"
        )


@router.get("/models")
async def get_available_models() -> Dict[str, Any]:
    """
    Get information about available models.
    
    Returns:
        Dict containing model information
    """
    try:
        # This would typically query the model registry
        # For now, return mock data
        models = {
            "lstm": {
                "name": "LSTM Air Quality Predictor",
                "version": "1.0.0",
                "description": "LSTM-based time series model for AQI prediction",
                "horizons": [6, 12, 24],
                "cities": ["Delhi", "Mumbai", "Bangalore"],
                "accuracy": 0.85,
                "last_trained": "2024-01-01T00:00:00Z"
            }
        }
        
        return {
            "models": models,
            "count": len(models),
            "timestamp": datetime.utcnow().isoformat() + "Z"
        }
        
    except Exception as e:
        logger.error(f"Failed to get available models: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve model information"
        )
