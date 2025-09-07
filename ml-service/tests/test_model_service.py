"""
Tests for Model Service
"""

import pytest
import asyncio
from unittest.mock import Mock, patch
from app.services.model_service import ModelService


class TestModelService:
    """Test cases for ModelService."""
    
    @pytest.fixture
    def model_service(self):
        """Create a ModelService instance for testing."""
        return ModelService()
    
    @pytest.mark.asyncio
    async def test_initialize(self, model_service):
        """Test model service initialization."""
        with patch.object(model_service, '_create_directories') as mock_create_dirs:
            with patch.object(model_service, '_load_models') as mock_load_models:
                await model_service.initialize()
                
                mock_create_dirs.assert_called_once()
                mock_load_models.assert_called_once()
                assert model_service.is_initialized is True
    
    @pytest.mark.asyncio
    async def test_predict_mock_data(self, model_service):
        """Test prediction with mock data."""
        model_service.is_initialized = True
        
        predictions = await model_service.predict("Delhi", [6, 12, 24])
        
        assert len(predictions) == 3
        assert all("horizon" in p for p in predictions)
        assert all("aqi" in p for p in predictions)
        assert all("confidence" in p for p in predictions)
        assert all("timestamp" in p for p in predictions)
    
    @pytest.mark.asyncio
    async def test_predict_not_initialized(self, model_service):
        """Test prediction when service is not initialized."""
        model_service.is_initialized = False
        
        with pytest.raises(RuntimeError, match="Model Service not initialized"):
            await model_service.predict("Delhi", [6, 12, 24])
    
    @pytest.mark.asyncio
    async def test_get_model_info(self, model_service):
        """Test getting model information."""
        info = await model_service.get_model_info()
        
        assert "name" in info
        assert "version" in info
        assert "type" in info
        assert "accuracy" in info
    
    @pytest.mark.asyncio
    async def test_get_status(self, model_service):
        """Test getting service status."""
        model_service.is_initialized = True
        model_service.models = {"test_model": Mock()}
        
        status = await model_service.get_status()
        
        assert status["status"] == "healthy"
        assert status["initialized"] is True
        assert status["models_loaded"] == 1
    
    def test_get_aqi_category(self, model_service):
        """Test AQI category classification."""
        assert model_service._get_aqi_category(25) == "Good"
        assert model_service._get_aqi_category(75) == "Moderate"
        assert model_service._get_aqi_category(125) == "Unhealthy for Sensitive Groups"
        assert model_service._get_aqi_category(175) == "Unhealthy"
        assert model_service._get_aqi_category(250) == "Very Unhealthy"
        assert model_service._get_aqi_category(350) == "Hazardous"
