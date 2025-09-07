"""
Data fetching service for OpenAQ and OpenWeather APIs
"""

import asyncio
import aiohttp
import json
from datetime import datetime, timedelta
from pathlib import Path
from typing import List, Dict, Any, Optional
import pandas as pd
from loguru import logger

from app.utils.config import get_settings


class DataFetcher:
    """Service for fetching data from external APIs."""
    
    def __init__(self):
        self.settings = get_settings()
        self.session: Optional[aiohttp.ClientSession] = None
        
    async def __aenter__(self):
        """Async context manager entry."""
        self.session = aiohttp.ClientSession()
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit."""
        if self.session:
            await self.session.close()
    
    async def fetch_openaq_data(
        self, 
        city: str, 
        start_date: str, 
        end_date: str,
        force: bool = False
    ) -> List[Dict[str, Any]]:
        """
        Fetch air quality data from OpenAQ API.
        
        Args:
            city: City name
            start_date: Start date (YYYY-MM-DD)
            end_date: End date (YYYY-MM-DD)
            force: Force re-fetch even if data exists
            
        Returns:
            List of air quality records
        """
        try:
            # Check if data already exists
            if not force:
                existing_data = self._load_existing_data(city, "openaq")
                if existing_data:
                    logger.info(f"Using existing OpenAQ data for {city}")
                    return existing_data
            
            logger.info(f"Fetching OpenAQ data for {city} from {start_date} to {end_date}")
            
            # Convert dates
            start_dt = datetime.strptime(start_date, "%Y-%m-%d")
            end_dt = datetime.strptime(end_date, "%Y-%m-%d")
            
            all_data = []
            current_date = start_dt
            
            while current_date <= end_dt:
                # Fetch data for current month
                month_data = await self._fetch_openaq_month(city, current_date)
                all_data.extend(month_data)
                
                # Move to next month
                if current_date.month == 12:
                    current_date = current_date.replace(year=current_date.year + 1, month=1)
                else:
                    current_date = current_date.replace(month=current_date.month + 1)
                
                # Rate limiting
                await asyncio.sleep(self.settings.RATE_LIMIT_DELAY)
            
            # Save data
            self._save_data(all_data, city, "openaq")
            
            logger.info(f"Fetched {len(all_data)} OpenAQ records for {city}")
            return all_data
            
        except Exception as e:
            logger.error(f"Failed to fetch OpenAQ data for {city}: {e}")
            raise
    
    async def fetch_weather_data(
        self, 
        city: str, 
        start_date: str, 
        end_date: str,
        force: bool = False
    ) -> List[Dict[str, Any]]:
        """
        Fetch weather data from OpenWeather API.
        
        Args:
            city: City name
            start_date: Start date (YYYY-MM-DD)
            end_date: End date (YYYY-MM-DD)
            force: Force re-fetch even if data exists
            
        Returns:
            List of weather records
        """
        try:
            # Check if data already exists
            if not force:
                existing_data = self._load_existing_data(city, "weather")
                if existing_data:
                    logger.info(f"Using existing weather data for {city}")
                    return existing_data
            
            if not self.settings.OPENWEATHER_API_KEY:
                logger.warning("OpenWeather API key not provided, using mock data")
                return self._generate_mock_weather_data(city, start_date, end_date)
            
            logger.info(f"Fetching weather data for {city} from {start_date} to {end_date}")
            
            # Convert dates
            start_dt = datetime.strptime(start_date, "%Y-%m-%d")
            end_dt = datetime.strptime(end_date, "%Y-%m-%d")
            
            all_data = []
            current_date = start_dt
            
            while current_date <= end_dt:
                # Fetch data for current day
                day_data = await self._fetch_weather_day(city, current_date)
                all_data.extend(day_data)
                
                current_date += timedelta(days=1)
                
                # Rate limiting
                await asyncio.sleep(self.settings.RATE_LIMIT_DELAY)
            
            # Save data
            self._save_data(all_data, city, "weather")
            
            logger.info(f"Fetched {len(all_data)} weather records for {city}")
            return all_data
            
        except Exception as e:
            logger.error(f"Failed to fetch weather data for {city}: {e}")
            raise
    
    async def _fetch_openaq_month(self, city: str, date: datetime) -> List[Dict[str, Any]]:
        """Fetch OpenAQ data for a specific month."""
        try:
            if not self.session:
                self.session = aiohttp.ClientSession()
            
            url = f"{self.settings.OPENAQ_BASE_URL}/measurements"
            params = {
                "city": city,
                "date_from": date.strftime("%Y-%m-%d"),
                "date_to": (date.replace(month=date.month % 12 + 1, day=1) - timedelta(days=1)).strftime("%Y-%m-%d"),
                "limit": self.settings.MAX_RECORDS_PER_REQUEST,
                "parameter": "pm25"
            }
            
            async with self.session.get(url, params=params) as response:
                if response.status == 200:
                    data = await response.json()
                    return data.get("results", [])
                else:
                    logger.warning(f"OpenAQ API returned status {response.status}")
                    return []
                    
        except Exception as e:
            logger.error(f"Failed to fetch OpenAQ data for {date}: {e}")
            return []
    
    async def _fetch_weather_day(self, city: str, date: datetime) -> List[Dict[str, Any]]:
        """Fetch weather data for a specific day."""
        try:
            if not self.session:
                self.session = aiohttp.ClientSession()
            
            # Use historical weather API
            url = f"{self.settings.OPENWEATHER_BASE_URL}/onecall/timemachine"
            params = {
                "lat": self._get_city_coordinates(city)[0],
                "lon": self._get_city_coordinates(city)[1],
                "dt": int(date.timestamp()),
                "appid": self.settings.OPENWEATHER_API_KEY,
                "units": "metric"
            }
            
            async with self.session.get(url, params=params) as response:
                if response.status == 200:
                    data = await response.json()
                    return [{
                        "timestamp": datetime.fromtimestamp(data["current"]["dt"]).isoformat(),
                        "temperature": data["current"]["temp"],
                        "humidity": data["current"]["humidity"],
                        "pressure": data["current"]["pressure"],
                        "wind_speed": data["current"]["wind_speed"],
                        "wind_direction": data["current"]["wind_deg"],
                        "rainfall": data["current"].get("rain", {}).get("1h", 0)
                    }]
                else:
                    logger.warning(f"OpenWeather API returned status {response.status}")
                    return []
                    
        except Exception as e:
            logger.error(f"Failed to fetch weather data for {date}: {e}")
            return []
    
    def _get_city_coordinates(self, city: str) -> tuple[float, float]:
        """Get coordinates for a city."""
        coordinates = {
            "Delhi": (28.6139, 77.2090),
            "Mumbai": (19.0760, 72.8777),
            "Bangalore": (12.9716, 77.5946),
            "Chennai": (13.0827, 80.2707),
            "Kolkata": (22.5726, 88.3639),
            "Hyderabad": (17.3850, 78.4867),
            "Pune": (18.5204, 73.8567),
            "Ahmedabad": (23.0225, 72.5714),
        }
        return coordinates.get(city, (28.6139, 77.2090))  # Default to Delhi
    
    def _generate_mock_weather_data(
        self, 
        city: str, 
        start_date: str, 
        end_date: str
    ) -> List[Dict[str, Any]]:
        """Generate mock weather data for testing."""
        import random
        
        start_dt = datetime.strptime(start_date, "%Y-%m-%d")
        end_dt = datetime.strptime(end_date, "%Y-%m-%d")
        
        data = []
        current_date = start_dt
        
        while current_date <= end_dt:
            data.append({
                "timestamp": current_date.isoformat(),
                "temperature": round(random.uniform(15, 35), 1),
                "humidity": round(random.uniform(30, 80), 1),
                "pressure": round(random.uniform(1000, 1020), 1),
                "wind_speed": round(random.uniform(0, 15), 1),
                "wind_direction": round(random.uniform(0, 360), 1),
                "rainfall": round(random.uniform(0, 5), 1)
            })
            current_date += timedelta(hours=1)
        
        return data
    
    def _load_existing_data(self, city: str, data_type: str) -> Optional[List[Dict[str, Any]]]:
        """Load existing data from file."""
        try:
            file_path = Path(self.settings.DATA_RAW_PATH) / data_type / f"{city}_{data_type}.json"
            if file_path.exists():
                with open(file_path, 'r') as f:
                    return json.load(f)
        except Exception as e:
            logger.warning(f"Failed to load existing data: {e}")
        return None
    
    def _save_data(self, data: List[Dict[str, Any]], city: str, data_type: str) -> None:
        """Save data to file."""
        try:
            file_path = Path(self.settings.DATA_RAW_PATH) / data_type / f"{city}_{data_type}.json"
            file_path.parent.mkdir(parents=True, exist_ok=True)
            
            with open(file_path, 'w') as f:
                json.dump(data, f, indent=2)
                
            logger.info(f"Saved {len(data)} records to {file_path}")
            
        except Exception as e:
            logger.error(f"Failed to save data: {e}")
            raise
