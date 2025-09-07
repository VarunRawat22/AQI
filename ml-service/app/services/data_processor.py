"""
Data processing service for cleaning and feature engineering
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from pathlib import Path
from typing import List, Dict, Any, Optional
from loguru import logger
from sklearn.preprocessing import StandardScaler
import pickle

from app.utils.config import get_settings


class DataProcessor:
    """Service for processing and cleaning air quality data."""
    
    def __init__(self):
        self.settings = get_settings()
        self.scalers: Dict[str, StandardScaler] = {}
        
    async def merge_data(
        self, 
        openaq_data: List[Dict[str, Any]], 
        weather_data: List[Dict[str, Any]],
        city: str
    ) -> pd.DataFrame:
        """
        Merge OpenAQ and weather data.
        
        Args:
            openaq_data: List of OpenAQ records
            weather_data: List of weather records
            city: City name
            
        Returns:
            Merged DataFrame
        """
        try:
            logger.info(f"Merging data for {city}")
            
            # Convert to DataFrames
            aqi_df = pd.DataFrame(openaq_data)
            weather_df = pd.DataFrame(weather_data)
            
            if aqi_df.empty or weather_df.empty:
                logger.warning(f"Empty data for {city}")
                return pd.DataFrame()
            
            # Process timestamps
            aqi_df['timestamp'] = pd.to_datetime(aqi_df['timestamp'])
            weather_df['timestamp'] = pd.to_datetime(weather_df['timestamp'])
            
            # Round timestamps to nearest hour for merging
            aqi_df['timestamp'] = aqi_df['timestamp'].dt.floor('H')
            weather_df['timestamp'] = weather_df['timestamp'].dt.floor('H')
            
            # Merge on timestamp
            merged_df = pd.merge(
                aqi_df, 
                weather_df, 
                on='timestamp', 
                how='outer'
            )
            
            # Sort by timestamp
            merged_df = merged_df.sort_values('timestamp').reset_index(drop=True)
            
            # Fill missing values
            merged_df = self._fill_missing_values(merged_df)
            
            # Remove outliers
            merged_df = self._remove_outliers(merged_df)
            
            logger.info(f"Merged data: {len(merged_df)} records")
            return merged_df
            
        except Exception as e:
            logger.error(f"Failed to merge data for {city}: {e}")
            raise
    
    async def engineer_features(
        self, 
        data: pd.DataFrame, 
        city: str
    ) -> pd.DataFrame:
        """
        Engineer features for machine learning.
        
        Args:
            data: Input DataFrame
            city: City name
            
        Returns:
            DataFrame with engineered features
        """
        try:
            logger.info(f"Engineering features for {city}")
            
            if data.empty:
                logger.warning(f"Empty data for {city}")
                return data
            
            # Create a copy
            df = data.copy()
            
            # Time-based features
            df['hour'] = df['timestamp'].dt.hour
            df['day_of_week'] = df['timestamp'].dt.dayofweek
            df['month'] = df['timestamp'].dt.month
            df['is_weekend'] = df['day_of_week'].isin([5, 6]).astype(int)
            
            # Cyclical encoding for time features
            df['hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24)
            df['hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24)
            df['day_sin'] = np.sin(2 * np.pi * df['day_of_week'] / 7)
            df['day_cos'] = np.cos(2 * np.pi * df['day_of_week'] / 7)
            
            # Lag features for AQI
            for lag in [1, 2, 3, 6, 12, 24, 48, 72]:
                df[f'aqi_lag_{lag}h'] = df['aqi'].shift(lag)
                df[f'pm25_lag_{lag}h'] = df['pm25'].shift(lag)
                df[f'pm10_lag_{lag}h'] = df['pm10'].shift(lag)
            
            # Moving averages
            for window in [3, 6, 12, 24]:
                df[f'aqi_ma_{window}h'] = df['aqi'].rolling(window=window).mean()
                df[f'pm25_ma_{window}h'] = df['pm25'].rolling(window=window).mean()
                df[f'pm10_ma_{window}h'] = df['pm10'].rolling(window=window).mean()
            
            # Moving standard deviations
            for window in [3, 6, 12, 24]:
                df[f'aqi_std_{window}h'] = df['aqi'].rolling(window=window).std()
                df[f'pm25_std_{window}h'] = df['pm25'].rolling(window=window).std()
                df[f'pm10_std_{window}h'] = df['pm10'].rolling(window=window).std()
            
            # Weather features
            if 'temperature' in df.columns:
                df['temp_lag_1h'] = df['temperature'].shift(1)
                df['temp_ma_3h'] = df['temperature'].rolling(window=3).mean()
                df['temp_std_3h'] = df['temperature'].rolling(window=3).std()
            
            if 'humidity' in df.columns:
                df['humidity_lag_1h'] = df['humidity'].shift(1)
                df['humidity_ma_3h'] = df['humidity'].rolling(window=3).mean()
            
            if 'wind_speed' in df.columns:
                df['wind_speed_lag_1h'] = df['wind_speed'].shift(1)
                df['wind_speed_ma_3h'] = df['wind_speed'].rolling(window=3).mean()
            
            if 'wind_direction' in df.columns:
                df['wind_dir_sin'] = np.sin(np.radians(df['wind_direction']))
                df['wind_dir_cos'] = np.cos(np.radians(df['wind_direction']))
            
            # AQI categories
            df['aqi_category'] = df['aqi'].apply(self._get_aqi_category)
            df['is_unhealthy'] = (df['aqi'] > 100).astype(int)
            df['is_very_unhealthy'] = (df['aqi'] > 200).astype(int)
            
            # Remove rows with NaN values (due to lag features)
            df = df.dropna()
            
            logger.info(f"Engineered features: {len(df)} records, {len(df.columns)} features")
            return df
            
        except Exception as e:
            logger.error(f"Failed to engineer features for {city}: {e}")
            raise
    
    async def save_processed_data(
        self, 
        data: pd.DataFrame, 
        city: str
    ) -> str:
        """
        Save processed data to parquet file.
        
        Args:
            data: Processed DataFrame
            city: City name
            
        Returns:
            Path to saved file
        """
        try:
            # Create output directory
            output_dir = Path(self.settings.DATA_PROCESSED_PATH)
            output_dir.mkdir(parents=True, exist_ok=True)
            
            # Save as parquet
            output_file = output_dir / f"{city}_hourly.parquet"
            data.to_parquet(output_file, index=False)
            
            logger.info(f"Saved processed data to {output_file}")
            return str(output_file)
            
        except Exception as e:
            logger.error(f"Failed to save processed data for {city}: {e}")
            raise
    
    def _fill_missing_values(self, df: pd.DataFrame) -> pd.DataFrame:
        """Fill missing values in the DataFrame."""
        try:
            # Forward fill for time series data
            numeric_columns = df.select_dtypes(include=[np.number]).columns
            df[numeric_columns] = df[numeric_columns].fillna(method='ffill')
            
            # Backward fill for any remaining NaN values
            df[numeric_columns] = df[numeric_columns].fillna(method='bfill')
            
            # Fill any remaining NaN with median
            for col in numeric_columns:
                if df[col].isna().any():
                    df[col] = df[col].fillna(df[col].median())
            
            return df
            
        except Exception as e:
            logger.error(f"Failed to fill missing values: {e}")
            return df
    
    def _remove_outliers(self, df: pd.DataFrame) -> pd.DataFrame:
        """Remove outliers using IQR method."""
        try:
            numeric_columns = df.select_dtypes(include=[np.number]).columns
            
            for col in numeric_columns:
                if col in ['timestamp', 'hour', 'day_of_week', 'month']:
                    continue
                    
                Q1 = df[col].quantile(0.25)
                Q3 = df[col].quantile(0.75)
                IQR = Q3 - Q1
                
                lower_bound = Q1 - 1.5 * IQR
                upper_bound = Q3 + 1.5 * IQR
                
                # Cap outliers instead of removing them
                df[col] = df[col].clip(lower=lower_bound, upper=upper_bound)
            
            return df
            
        except Exception as e:
            logger.error(f"Failed to remove outliers: {e}")
            return df
    
    def _get_aqi_category(self, aqi: float) -> str:
        """Get AQI category based on AQI value."""
        if pd.isna(aqi):
            return "Unknown"
        elif aqi <= 50:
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
