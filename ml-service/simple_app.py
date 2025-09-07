"""
Simple FastAPI app for testing
"""

from fastapi import FastAPI
from datetime import datetime
import uvicorn

app = FastAPI(title="BreatheWise ML Service", version="1.0.0")

@app.get("/")
async def root():
    return {
        "service": "BreatheWise ML Service",
        "version": "1.0.0",
        "status": "running",
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "service": "breathewise-ml",
        "version": "1.0.0"
    }

@app.post("/predict")
async def predict(city: str, horizons: list = [6, 12, 24]):
    """Mock prediction endpoint"""
    predictions = []
    for horizon in horizons:
        predictions.append({
            "horizon": horizon,
            "aqi": 50 + (horizon * 2),  # Mock AQI values
            "confidence": 0.85,
            "timestamp": datetime.utcnow().isoformat() + "Z"
        })
    
    return {
        "city": city,
        "predictions": predictions,
        "model_info": {
            "name": "Mock LSTM Model",
            "version": "1.0.0",
            "accuracy": 0.85
        },
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
