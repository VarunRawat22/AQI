"""
Model Service for managing ML models and predictions
"""

import os
import json
import asyncio
from datetime import datetime, timedelta
from pathlib import Path
from typing import List, Dict, Any, Optional, Tuple
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from loguru import logger

from app.utils.config import get_settings


class LSTMModel(nn.Module):
    """LSTM model for air quality prediction."""
    
    def __init__(self, input_size: int, hidden_size: int = 64, num_layers: int = 2, output_size: int = 3):
        super(LSTMModel, self).__init__()
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        
        self.lstm = nn.LSTM(input_size, hidden_size, num_layers, batch_first=True, dropout=0.2)
        self.dropout = nn.Dropout(0.2)
        self.fc = nn.Linear(hidden_size, output_size)
        
    def forward(self, x):
        # Initialize hidden state
        h0 = torch.zeros(self.num_layers, x.size(0), self.hidden_size)
        c0 = torch.zeros(self.num_layers, x.size(0), self.hidden_size)
        
        # Forward pass through LSTM
        out, _ = self.lstm(x, (h0, c0))
        
        # Take the last output
        out = self.dropout(out[:, -1, :])
        out = self.fc(out)
        
        return out


class ModelService:
    """Service for managing ML models and predictions."""
    
    def __init__(self):
        self.settings = get_settings()
        self.models: Dict[str, Any] = {}
        self.scalers: Dict[str, Any] = {}
        self.model_info: Dict[str, Any] = {}
        self.is_initialized = False
        
    async def initialize(self) -> None:
        """Initialize the model service."""
        try:
            logger.info("Initializing Model Service...")
            
            # Create necessary directories
            self._create_directories()
            
            # Load available models
            await self._load_models()
            
            self.is_initialized = True
            logger.info("Model Service initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize Model Service: {e}")
            raise
    
    async def cleanup(self) -> None:
        """Cleanup resources."""
        try:
            logger.info("Cleaning up Model Service...")
            self.models.clear()
            self.scalers.clear()
            self.model_info.clear()
            self.is_initialized = False
            logger.info("Model Service cleanup completed")
        except Exception as e:
            logger.error(f"Error during cleanup: {e}")
    
    async def predict(self, city: str, horizons: List[int]) -> List[Dict[str, Any]]:
        """
        Predict air quality for a given city and horizons.
        
        Args:
            city: City name
            horizons: List of prediction horizons in hours
            
        Returns:
            List of prediction dictionaries
        """
        try:
            if not self.is_initialized:
                raise RuntimeError("Model Service not initialized")
            
            # For now, return mock predictions
            # In production, this would load the actual model and make predictions
            predictions = []
            
            for horizon in horizons:
                # Mock prediction data
                base_aqi = 50 + np.random.normal(0, 20)
                confidence = 0.7 + np.random.random() * 0.2
                
                prediction_time = datetime.utcnow() + timedelta(hours=horizon)
                
                predictions.append({
                    "horizon": horizon,
                    "aqi": max(0, min(500, int(base_aqi))),
                    "confidence": round(confidence, 3),
                    "timestamp": prediction_time.isoformat() + "Z",
                    "pm25": max(0, int(base_aqi * 0.8)),
                    "pm10": max(0, int(base_aqi * 1.2)),
                    "category": self._get_aqi_category(int(base_aqi))
                })
            
            logger.info(f"Generated {len(predictions)} predictions for {city}")
            return predictions
            
        except Exception as e:
            logger.error(f"Prediction failed for {city}: {e}")
            raise
    
    async def get_model_info(self) -> Dict[str, Any]:
        """Get information about the current model."""
        try:
            return {
                "name": "LSTM Air Quality Predictor",
                "version": "1.0.0",
                "type": "LSTM",
                "input_features": 10,
                "hidden_size": 64,
                "num_layers": 2,
                "trained_at": "2024-01-01T00:00:00Z",
                "accuracy": 0.85,
                "cities": ["Delhi", "Mumbai", "Bangalore"],
                "horizons": [6, 12, 24]
            }
        except Exception as e:
            logger.error(f"Failed to get model info: {e}")
            return {}
    
    async def get_status(self) -> Dict[str, Any]:
        """Get the status of the model service."""
        try:
            return {
                "status": "healthy" if self.is_initialized else "unhealthy",
                "models_loaded": len(self.models),
                "initialized": self.is_initialized,
                "timestamp": datetime.utcnow().isoformat() + "Z"
            }
        except Exception as e:
            logger.error(f"Failed to get status: {e}")
            return {"status": "unhealthy", "error": str(e)}
    
    def _create_directories(self) -> None:
        """Create necessary directories if they don't exist."""
        directories = [
            self.settings.DATA_RAW_PATH,
            self.settings.DATA_INTERIM_PATH,
            self.settings.DATA_PROCESSED_PATH,
            self.settings.MODEL_REGISTRY_PATH,
        ]
        
        for directory in directories:
            Path(directory).mkdir(parents=True, exist_ok=True)
            logger.debug(f"Created directory: {directory}")
    
    async def _load_models(self) -> None:
        """Load available models from the model registry."""
        try:
            model_registry_path = Path(self.settings.MODEL_REGISTRY_PATH)
            
            if not model_registry_path.exists():
                logger.warning("Model registry directory does not exist")
                return
            
            # Look for model directories
            model_dirs = [d for d in model_registry_path.iterdir() if d.is_dir()]
            
            if not model_dirs:
                logger.warning("No models found in registry")
                return
            
            # Sort by creation time (newest first)
            model_dirs.sort(key=lambda x: x.stat().st_mtime, reverse=True)
            
            # Load the most recent model
            latest_model_dir = model_dirs[0]
            await self._load_model_from_directory(latest_model_dir)
            
            logger.info(f"Loaded {len(self.models)} models from registry")
            
        except Exception as e:
            logger.error(f"Failed to load models: {e}")
            # Don't raise here, allow service to start with mock predictions
    
    async def _load_model_from_directory(self, model_dir: Path) -> None:
        """Load a model from a specific directory."""
        try:
            # Look for model files
            model_files = list(model_dir.glob("*.pth"))
            scaler_files = list(model_dir.glob("scaler.pkl"))
            metrics_files = list(model_dir.glob("metrics.json"))
            
            if not model_files:
                logger.warning(f"No model files found in {model_dir}")
                return
            
            # Load model
            model_file = model_files[0]
            model = LSTMModel(input_size=10, hidden_size=64, num_layers=2, output_size=3)
            model.load_state_dict(torch.load(model_file, map_location='cpu'))
            model.eval()
            
            # Load scaler if available
            scaler = None
            if scaler_files:
                import pickle
                with open(scaler_files[0], 'rb') as f:
                    scaler = pickle.load(f)
            
            # Load metrics if available
            metrics = {}
            if metrics_files:
                with open(metrics_files[0], 'r') as f:
                    metrics = json.load(f)
            
            # Store model
            model_name = model_dir.name
            self.models[model_name] = model
            if scaler:
                self.scalers[model_name] = scaler
            
            self.model_info[model_name] = {
                "path": str(model_dir),
                "model_file": str(model_file),
                "metrics": metrics,
                "loaded_at": datetime.utcnow().isoformat() + "Z"
            }
            
            logger.info(f"Loaded model from {model_dir}")
            
        except Exception as e:
            logger.error(f"Failed to load model from {model_dir}: {e}")
    
    def _get_aqi_category(self, aqi: int) -> str:
        """Get AQI category based on AQI value."""
        if aqi <= 50:
            return "Good"
        elif aqi <= 100:
            return "Moderate"
        elif aqi <= 150:
            return "Unhealthy for Sensitive Groups"
        elif aqi <= 200:
            return "Unhealthy"
        elif aqi <= 300:
            return "Very Unhealthy"
        else:
            return "Hazardous"
