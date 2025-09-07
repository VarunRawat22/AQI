# BreatheWise - AQI Prediction System

A production-ready monorepo for air quality prediction using machine learning, featuring real-time data ingestion, LSTM-based forecasting, and a modern web interface.

## 🏗️ Architecture

- **Frontend**: React + Vite + Tailwind + Framer Motion
- **Backend**: Node.js + Express + MongoDB (Mongoose)
- **ML Service**: Python 3.11 + FastAPI + PyTorch + ONNX
- **Data Sources**: OpenAQ (AQI data) + OpenWeather (weather data)
- **Orchestration**: Docker Compose
- **Testing**: Jest (backend), Vitest (frontend), PyTest (ml-service)

## 🚀 Quick Start

### 1. Environment Setup

```bash
# Copy environment template
cp infra/env.sample .env

# Edit .env with your API keys
# Required: OPENWEATHER_API_KEY
# Optional: Customize other settings
```

### 2. Start Services

```bash
# Build and run all services
make up

# Or start individual services
make serve  # API stack only
```

### 3. Data Pipeline

```bash
# Fetch historical data for Delhi (last 12 months)
make fetch CITY=Delhi SINCE=2024-01-01 UNTIL=2025-09-01

# Train model
make train CITY=Delhi
```

### 4. Access Applications

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **ML Service**: http://localhost:8000
- **MongoDB**: localhost:27017

## 📁 Project Structure

```
breathewise/
├── frontend/           # React + Vite + Tailwind
├── backend/            # Node.js + Express + MongoDB
├── ml-service/         # Python + FastAPI + PyTorch
├── data/              # Data storage
│   ├── raw/           # Fetched JSON/CSV files
│   ├── interim/       # Merged, cleaned data
│   └── processed/     # Train-ready parquet files
├── model_registry/    # Model artifacts by timestamp
├── infra/             # Docker Compose + environment
└── Makefile          # Development commands
```

## 🔧 Development Commands

```bash
# Docker operations
make up              # Start all services
make down            # Stop all services
make logs            # View logs
make rebuild         # Rebuild all images

# Data operations
make fetch           # Fetch data for default city
make train           # Train model for default city
make clean-data      # Clean data directories

# Development
make dev-frontend    # Start frontend dev server
make dev-backend     # Start backend dev server
make dev-ml          # Start ML service dev server

# Testing
make test            # Run all tests
make test-frontend   # Frontend tests only
make test-backend    # Backend tests only
make test-ml         # ML service tests only

# Linting
make lint            # Lint all code
make format          # Format all code
```

## 🌍 Data Sources

- **OpenAQ**: Real-time and historical air quality data
- **OpenWeather**: Weather data including temperature, humidity, pressure, wind

## 🤖 ML Pipeline

1. **Data Ingestion**: Fetch historical AQI and weather data
2. **Feature Engineering**: Create lag features, moving averages, weather features
3. **Model Training**: LSTM-based time series forecasting
4. **Model Serving**: FastAPI endpoint for predictions
5. **Auto-retraining**: Scheduled model updates

## 📊 Features

- Real-time AQI monitoring
- Multi-horizon forecasting (6h, 12h, 24h)
- Interactive maps and charts
- Health recommendations
- Mobile-first responsive design
- Dark mode support

## 🔐 Environment Variables

See `infra/env.sample` for all available configuration options.

## 📝 License

MIT License - see LICENSE file for details.
