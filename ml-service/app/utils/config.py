"""
Configuration management for BreatheWise ML Service
"""

import os
from typing import List, Optional
from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Application
    DEBUG: bool = Field(default=False, env="DEBUG")
    ENVIRONMENT: str = Field(default="development", env="ENVIRONMENT")
    
    # API Configuration
    API_HOST: str = Field(default="0.0.0.0", env="API_HOST")
    API_PORT: int = Field(default=8000, env="API_PORT")
    
    # CORS Configuration
    CORS_ORIGINS: List[str] = Field(
        default=["http://localhost:3000", "http://localhost:5173"],
        env="CORS_ORIGINS"
    )
    ALLOWED_HOSTS: List[str] = Field(
        default=["localhost", "127.0.0.1"],
        env="ALLOWED_HOSTS"
    )
    
    # Data Sources
    OPENAQ_BASE_URL: str = Field(
        default="https://api.openaq.org/v2",
        env="OPENAQ_BASE_URL"
    )
    OPENWEATHER_BASE_URL: str = Field(
        default="https://api.openweathermap.org/data/2.5",
        env="OPENWEATHER_BASE_URL"
    )
    OPENWEATHER_API_KEY: Optional[str] = Field(
        default=None,
        env="OPENWEATHER_API_KEY"
    )
    
    # Database
    MONGO_URI: str = Field(
        default="mongodb://localhost:27017/breathewise",
        env="MONGO_URI"
    )
    
    # Data Paths
    DATA_RAW_PATH: str = Field(
        default="./data/raw",
        env="DATA_RAW_PATH"
    )
    DATA_INTERIM_PATH: str = Field(
        default="./data/interim",
        env="DATA_INTERIM_PATH"
    )
    DATA_PROCESSED_PATH: str = Field(
        default="./data/processed",
        env="DATA_PROCESSED_PATH"
    )
    MODEL_REGISTRY_PATH: str = Field(
        default="./model_registry",
        env="MODEL_REGISTRY_PATH"
    )
    
    # Model Configuration
    DEFAULT_CITY: str = Field(default="Delhi", env="DEFAULT_CITY")
    DEFAULT_HORIZONS: List[int] = Field(default=[6, 12, 24], env="DEFAULT_HORIZONS")
    DEFAULT_WINDOW_SIZE: int = Field(default=72, env="DEFAULT_WINDOW_SIZE")
    DEFAULT_BATCH_SIZE: int = Field(default=64, env="DEFAULT_BATCH_SIZE")
    DEFAULT_EPOCHS: int = Field(default=50, env="DEFAULT_EPOCHS")
    DEFAULT_PATIENCE: int = Field(default=7, env="DEFAULT_PATIENCE")
    
    # Logging
    LOG_LEVEL: str = Field(default="INFO", env="LOG_LEVEL")
    LOG_FORMAT: str = Field(default="json", env="LOG_FORMAT")
    
    # Rate Limiting
    RATE_LIMIT_DELAY: float = Field(default=1.0, env="RATE_LIMIT_DELAY")
    MAX_RECORDS_PER_REQUEST: int = Field(default=10000, env="MAX_RECORDS_PER_REQUEST")
    
    class Config:
        env_file = ".env"
        case_sensitive = False


# Global settings instance
_settings: Optional[Settings] = None


def get_settings() -> Settings:
    """Get application settings (singleton pattern)."""
    global _settings
    if _settings is None:
        _settings = Settings()
    return _settings
