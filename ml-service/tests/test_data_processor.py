"""
Tests for Data Processor
"""

import pytest
import pandas as pd
import numpy as np
from app.services.data_processor import DataProcessor


class TestDataProcessor:
    """Test cases for DataProcessor."""
    
    @pytest.fixture
    def data_processor(self):
        """Create a DataProcessor instance for testing."""
        return DataProcessor()
    
    @pytest.fixture
    def sample_aqi_data(self):
        """Create sample AQI data for testing."""
        return [
            {
                "timestamp": "2024-01-01T00:00:00Z",
                "aqi": 50,
                "pm25": 25,
                "pm10": 30,
                "city": "Delhi"
            },
            {
                "timestamp": "2024-01-01T01:00:00Z",
                "aqi": 55,
                "pm25": 28,
                "pm10": 33,
                "city": "Delhi"
            }
        ]
    
    @pytest.fixture
    def sample_weather_data(self):
        """Create sample weather data for testing."""
        return [
            {
                "timestamp": "2024-01-01T00:00:00Z",
                "temperature": 25.0,
                "humidity": 60.0,
                "pressure": 1013.0,
                "wind_speed": 10.0,
                "wind_direction": 180.0,
                "rainfall": 0.0
            },
            {
                "timestamp": "2024-01-01T01:00:00Z",
                "temperature": 24.5,
                "humidity": 62.0,
                "pressure": 1012.0,
                "wind_speed": 12.0,
                "wind_direction": 185.0,
                "rainfall": 0.0
            }
        ]
    
    @pytest.mark.asyncio
    async def test_merge_data(self, data_processor, sample_aqi_data, sample_weather_data):
        """Test data merging functionality."""
        result = await data_processor.merge_data(
            openaq_data=sample_aqi_data,
            weather_data=sample_weather_data,
            city="Delhi"
        )
        
        assert isinstance(result, pd.DataFrame)
        assert len(result) > 0
        assert "aqi" in result.columns
        assert "temperature" in result.columns
        assert "timestamp" in result.columns
    
    @pytest.mark.asyncio
    async def test_engineer_features(self, data_processor):
        """Test feature engineering functionality."""
        # Create sample data
        data = pd.DataFrame({
            "timestamp": pd.date_range("2024-01-01", periods=100, freq="H"),
            "aqi": np.random.randint(50, 150, 100),
            "pm25": np.random.randint(20, 80, 100),
            "pm10": np.random.randint(30, 100, 100),
            "temperature": np.random.uniform(20, 35, 100),
            "humidity": np.random.uniform(40, 80, 100),
            "wind_speed": np.random.uniform(5, 15, 100),
            "wind_direction": np.random.uniform(0, 360, 100)
        })
        
        result = await data_processor.engineer_features(data, "Delhi")
        
        assert isinstance(result, pd.DataFrame)
        assert len(result) > 0
        assert "hour" in result.columns
        assert "day_of_week" in result.columns
        assert "aqi_lag_1h" in result.columns
        assert "aqi_ma_3h" in result.columns
        assert "aqi_category" in result.columns
    
    def test_get_aqi_category(self, data_processor):
        """Test AQI category classification."""
        assert data_processor._get_aqi_category(25) == "Good"
        assert data_processor._get_aqi_category(75) == "Moderate"
        assert data_processor._get_aqi_category(125) == "Unhealthy for Sensitive Groups"
        assert data_processor._get_aqi_category(175) == "Unhealthy"
        assert data_processor._get_aqi_category(250) == "Very Unhealthy"
        assert data_processor._get_aqi_category(350) == "Hazardous"
        assert data_processor._get_aqi_category(np.nan) == "Unknown"
    
    def test_fill_missing_values(self, data_processor):
        """Test missing value filling."""
        # Create data with missing values
        data = pd.DataFrame({
            "aqi": [50, np.nan, 60, np.nan, 70],
            "pm25": [25, 30, np.nan, 35, 40],
            "temperature": [20, 22, 24, np.nan, 26]
        })
        
        result = data_processor._fill_missing_values(data)
        
        assert not result.isna().any().any()
        assert len(result) == 5
    
    def test_remove_outliers(self, data_processor):
        """Test outlier removal."""
        # Create data with outliers
        data = pd.DataFrame({
            "aqi": [50, 60, 70, 1000, 80, 90],  # 1000 is an outlier
            "pm25": [25, 30, 35, 40, 45, 50],
            "temperature": [20, 22, 24, 26, 28, 30]
        })
        
        result = data_processor._remove_outliers(data)
        
        # Check that outliers are capped, not removed
        assert len(result) == 6
        assert result["aqi"].max() < 1000  # Outlier should be capped
