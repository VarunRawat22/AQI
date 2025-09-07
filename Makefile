# BreatheWise - Development Makefile

.PHONY: help up down logs rebuild clean-data fetch train serve dev-frontend dev-backend dev-ml test test-frontend test-backend test-ml lint format

# Default values
CITY ?= Delhi
SINCE ?= 2024-01-01
UNTIL ?= 2025-09-01
HORIZONS ?= 6 12 24
WINDOW ?= 72
EPOCHS ?= 50
BATCH_SIZE ?= 64
PATIENCE ?= 7

help: ## Show this help message
	@echo "BreatheWise Development Commands"
	@echo "================================"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# Docker operations
up: ## Start all services
	docker-compose -f infra/docker-compose.yml up -d --build

down: ## Stop all services
	docker-compose -f infra/docker-compose.yml down

logs: ## View logs from all services
	docker-compose -f infra/docker-compose.yml logs -f

rebuild: ## Rebuild all Docker images
	docker-compose -f infra/docker-compose.yml build --no-cache

# Data operations
fetch: ## Fetch data for specified city
	docker-compose -f infra/docker-compose.yml exec ml-service python -m scripts.pipeline --city $(CITY) --since $(SINCE) --until $(UNTIL)

train: ## Train model for specified city
	docker-compose -f infra/docker-compose.yml exec ml-service python -m train.run --city $(CITY) --input data/processed/$(CITY)_hourly.parquet --horizons $(HORIZONS) --window $(WINDOW) --epochs $(EPOCHS) --batch $(BATCH_SIZE) --patience $(PATIENCE)

clean-data: ## Clean data directories
	rm -rf data/raw/* data/interim/* data/processed/*

# Service operations
serve: ## Start API stack (backend + ml-service + mongo)
	docker-compose -f infra/docker-compose.yml up -d mongo backend ml-service

# Development servers
dev-frontend: ## Start frontend development server
	cd frontend && npm run dev

dev-backend: ## Start backend development server
	cd backend && npm run dev

dev-ml: ## Start ML service development server
	cd ml-service && python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Testing
test: test-frontend test-backend test-ml ## Run all tests

test-frontend: ## Run frontend tests
	cd frontend && npm test

test-backend: ## Run backend tests
	cd backend && npm test

test-ml: ## Run ML service tests
	cd ml-service && python -m pytest

# Code quality
lint: ## Lint all code
	cd frontend && npm run lint
	cd backend && npm run lint
	cd ml-service && ruff check . && black --check .

format: ## Format all code
	cd frontend && npm run format
	cd backend && npm run format
	cd ml-service && black . && isort .

# Database operations
mongo-shell: ## Connect to MongoDB shell
	docker-compose -f infra/docker-compose.yml exec mongo mongosh breathewise

# Model operations
list-models: ## List available models
	ls -la model_registry/

clean-models: ## Clean old model artifacts (keep last 5)
	cd model_registry && ls -t | tail -n +6 | xargs rm -rf

# Health checks
health: ## Check service health
	@echo "Checking service health..."
	@curl -s http://localhost:3000/api/health || echo "Backend: DOWN"
	@curl -s http://localhost:8000/health || echo "ML Service: DOWN"
	@curl -s http://localhost:5173 > /dev/null || echo "Frontend: DOWN"

# Production deployment
deploy: ## Deploy to production (placeholder)
	@echo "Production deployment not implemented yet"
	@echo "This would typically involve:"
	@echo "1. Building production images"
	@echo "2. Pushing to container registry"
	@echo "3. Deploying to cloud infrastructure"
