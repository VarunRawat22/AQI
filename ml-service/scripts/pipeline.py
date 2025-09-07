"""
Data Pipeline for fetching and processing air quality data
"""

import asyncio
import argparse
import sys
from datetime import datetime, timedelta
from pathlib import Path
from typing import List, Dict, Any
import pandas as pd
from loguru import logger

# Add the project root to Python path
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))

from app.services.data_fetcher import DataFetcher
from app.services.data_processor import DataProcessor
from app.utils.config import get_settings


async def main():
    """Main pipeline function."""
    parser = argparse.ArgumentParser(description="BreatheWise Data Pipeline")
    parser.add_argument("--city", required=True, help="City name to process")
    parser.add_argument("--since", required=True, help="Start date (YYYY-MM-DD)")
    parser.add_argument("--until", required=True, help="End date (YYYY-MM-DD)")
    parser.add_argument("--force", action="store_true", help="Force re-fetch data")
    
    args = parser.parse_args()
    
    # Configure logging
    logger.remove()
    logger.add(
        sys.stdout,
        format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>",
        level="INFO"
    )
    
    try:
        settings = get_settings()
        logger.info(f"Starting data pipeline for {args.city}")
        logger.info(f"Date range: {args.since} to {args.until}")
        
        # Initialize services
        data_fetcher = DataFetcher()
        data_processor = DataProcessor()
        
        # Step 1: Fetch OpenAQ data
        logger.info("Step 1: Fetching OpenAQ data...")
        openaq_data = await data_fetcher.fetch_openaq_data(
            city=args.city,
            start_date=args.since,
            end_date=args.until,
            force=args.force
        )
        logger.info(f"Fetched {len(openaq_data)} OpenAQ records")
        
        # Step 2: Fetch OpenWeather data
        logger.info("Step 2: Fetching OpenWeather data...")
        weather_data = await data_fetcher.fetch_weather_data(
            city=args.city,
            start_date=args.since,
            end_date=args.until,
            force=args.force
        )
        logger.info(f"Fetched {len(weather_data)} weather records")
        
        # Step 3: Merge and clean data
        logger.info("Step 3: Merging and cleaning data...")
        merged_data = await data_processor.merge_data(
            openaq_data=openaq_data,
            weather_data=weather_data,
            city=args.city
        )
        logger.info(f"Merged data: {len(merged_data)} records")
        
        # Step 4: Feature engineering
        logger.info("Step 4: Engineering features...")
        processed_data = await data_processor.engineer_features(
            data=merged_data,
            city=args.city
        )
        logger.info(f"Processed data: {len(processed_data)} records")
        
        # Step 5: Save processed data
        logger.info("Step 5: Saving processed data...")
        output_path = await data_processor.save_processed_data(
            data=processed_data,
            city=args.city
        )
        logger.info(f"Data saved to: {output_path}")
        
        logger.info("Pipeline completed successfully!")
        
    except Exception as e:
        logger.error(f"Pipeline failed: {e}")
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
