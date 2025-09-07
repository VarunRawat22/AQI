"""
Model training pipeline for air quality prediction
"""

import argparse
import asyncio
import sys
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Any, Tuple
import pandas as pd
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, TensorDataset
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import TimeSeriesSplit
from sklearn.metrics import mean_absolute_error, mean_squared_error
import json
import pickle
from loguru import logger

# Add the project root to Python path
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))

from app.services.data_processor import DataProcessor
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


class ModelTrainer:
    """Model trainer for air quality prediction."""
    
    def __init__(self):
        self.settings = get_settings()
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        self.scaler = StandardScaler()
        self.model = None
        
    async def train(
        self,
        city: str,
        input_file: str,
        horizons: List[int],
        window_size: int,
        epochs: int,
        batch_size: int,
        patience: int
    ) -> Dict[str, Any]:
        """
        Train the LSTM model.
        
        Args:
            city: City name
            input_file: Path to input data file
            horizons: List of prediction horizons
            window_size: Input window size
            epochs: Number of training epochs
            batch_size: Batch size
            patience: Early stopping patience
            
        Returns:
            Training results dictionary
        """
        try:
            logger.info(f"Starting training for {city}")
            logger.info(f"Input file: {input_file}")
            logger.info(f"Horizons: {horizons}")
            logger.info(f"Window size: {window_size}")
            logger.info(f"Epochs: {epochs}")
            logger.info(f"Batch size: {batch_size}")
            
            # Load data
            data = pd.read_parquet(input_file)
            logger.info(f"Loaded data: {len(data)} records, {len(data.columns)} features")
            
            # Prepare data
            X, y = self._prepare_data(data, horizons, window_size)
            logger.info(f"Prepared data: X shape {X.shape}, y shape {y.shape}")
            
            # Split data
            X_train, X_val, y_train, y_val = self._split_data(X, y)
            logger.info(f"Split data: Train {X_train.shape}, Val {X_val.shape}")
            
            # Scale features
            X_train_scaled = self.scaler.fit_transform(X_train.reshape(-1, X_train.shape[-1]))
            X_val_scaled = self.scaler.transform(X_val.reshape(-1, X_val.shape[-1]))
            
            X_train_scaled = X_train_scaled.reshape(X_train.shape)
            X_val_scaled = X_val_scaled.reshape(X_val.shape)
            
            # Create data loaders
            train_loader = self._create_data_loader(X_train_scaled, y_train, batch_size)
            val_loader = self._create_data_loader(X_val_scaled, y_val, batch_size)
            
            # Initialize model
            input_size = X_train.shape[-1]
            self.model = LSTMModel(input_size=input_size, output_size=len(horizons))
            self.model.to(self.device)
            
            # Training setup
            criterion = nn.MSELoss()
            optimizer = optim.Adam(self.model.parameters(), lr=0.001)
            scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, patience=5, factor=0.5)
            
            # Training loop
            best_val_loss = float('inf')
            patience_counter = 0
            train_losses = []
            val_losses = []
            
            for epoch in range(epochs):
                # Training
                train_loss = self._train_epoch(self.model, train_loader, criterion, optimizer)
                train_losses.append(train_loss)
                
                # Validation
                val_loss = self._validate_epoch(self.model, val_loader, criterion)
                val_losses.append(val_loss)
                
                # Learning rate scheduling
                scheduler.step(val_loss)
                
                # Early stopping
                if val_loss < best_val_loss:
                    best_val_loss = val_loss
                    patience_counter = 0
                    # Save best model
                    await self._save_model(city, horizons, window_size)
                else:
                    patience_counter += 1
                
                if patience_counter >= patience:
                    logger.info(f"Early stopping at epoch {epoch + 1}")
                    break
                
                if (epoch + 1) % 10 == 0:
                    logger.info(f"Epoch {epoch + 1}/{epochs}, Train Loss: {train_loss:.4f}, Val Loss: {val_loss:.4f}")
            
            # Evaluate model
            metrics = await self._evaluate_model(self.model, val_loader, horizons)
            
            # Save training results
            results = {
                "city": city,
                "horizons": horizons,
                "window_size": window_size,
                "epochs_trained": epoch + 1,
                "best_val_loss": best_val_loss,
                "train_losses": train_losses,
                "val_losses": val_losses,
                "metrics": metrics,
                "model_info": {
                    "input_size": input_size,
                    "hidden_size": 64,
                    "num_layers": 2,
                    "output_size": len(horizons)
                }
            }
            
            await self._save_results(results, city)
            
            logger.info(f"Training completed for {city}")
            logger.info(f"Best validation loss: {best_val_loss:.4f}")
            logger.info(f"Metrics: {metrics}")
            
            return results
            
        except Exception as e:
            logger.error(f"Training failed for {city}: {e}")
            raise
    
    def _prepare_data(
        self, 
        data: pd.DataFrame, 
        horizons: List[int], 
        window_size: int
    ) -> Tuple[np.ndarray, np.ndarray]:
        """Prepare data for training."""
        try:
            # Select features (exclude timestamp and target columns)
            feature_columns = [col for col in data.columns if col not in ['timestamp', 'aqi']]
            X = data[feature_columns].values
            
            # Create target variables for each horizon
            y_list = []
            for horizon in horizons:
                y_horizon = data['aqi'].shift(-horizon).values
                y_list.append(y_horizon)
            
            y = np.column_stack(y_list)
            
            # Remove rows with NaN values
            valid_indices = ~np.isnan(y).any(axis=1)
            X = X[valid_indices]
            y = y[valid_indices]
            
            # Create sequences
            X_sequences = []
            y_sequences = []
            
            for i in range(len(X) - window_size):
                X_sequences.append(X[i:i + window_size])
                y_sequences.append(y[i + window_size])
            
            X_sequences = np.array(X_sequences)
            y_sequences = np.array(y_sequences)
            
            return X_sequences, y_sequences
            
        except Exception as e:
            logger.error(f"Failed to prepare data: {e}")
            raise
    
    def _split_data(self, X: np.ndarray, y: np.ndarray) -> Tuple[np.ndarray, ...]:
        """Split data into train and validation sets."""
        split_idx = int(0.8 * len(X))
        return X[:split_idx], X[split_idx:], y[:split_idx], y[split_idx:]
    
    def _create_data_loader(
        self, 
        X: np.ndarray, 
        y: np.ndarray, 
        batch_size: int
    ) -> DataLoader:
        """Create PyTorch data loader."""
        X_tensor = torch.FloatTensor(X)
        y_tensor = torch.FloatTensor(y)
        
        dataset = TensorDataset(X_tensor, y_tensor)
        return DataLoader(dataset, batch_size=batch_size, shuffle=True)
    
    def _train_epoch(
        self, 
        model: nn.Module, 
        train_loader: DataLoader, 
        criterion: nn.Module, 
        optimizer: optim.Optimizer
    ) -> float:
        """Train for one epoch."""
        model.train()
        total_loss = 0
        
        for batch_X, batch_y in train_loader:
            batch_X, batch_y = batch_X.to(self.device), batch_y.to(self.device)
            
            optimizer.zero_grad()
            outputs = model(batch_X)
            loss = criterion(outputs, batch_y)
            loss.backward()
            optimizer.step()
            
            total_loss += loss.item()
        
        return total_loss / len(train_loader)
    
    def _validate_epoch(
        self, 
        model: nn.Module, 
        val_loader: DataLoader, 
        criterion: nn.Module
    ) -> float:
        """Validate for one epoch."""
        model.eval()
        total_loss = 0
        
        with torch.no_grad():
            for batch_X, batch_y in val_loader:
                batch_X, batch_y = batch_X.to(self.device), batch_y.to(self.device)
                outputs = model(batch_X)
                loss = criterion(outputs, batch_y)
                total_loss += loss.item()
        
        return total_loss / len(val_loader)
    
    async def _evaluate_model(
        self, 
        model: nn.Module, 
        val_loader: DataLoader, 
        horizons: List[int]
    ) -> Dict[str, float]:
        """Evaluate model performance."""
        model.eval()
        all_predictions = []
        all_targets = []
        
        with torch.no_grad():
            for batch_X, batch_y in val_loader:
                batch_X, batch_y = batch_X.to(self.device), batch_y.to(self.device)
                outputs = model(batch_X)
                
                all_predictions.append(outputs.cpu().numpy())
                all_targets.append(batch_y.cpu().numpy())
        
        predictions = np.vstack(all_predictions)
        targets = np.vstack(all_targets)
        
        metrics = {}
        for i, horizon in enumerate(horizons):
            mae = mean_absolute_error(targets[:, i], predictions[:, i])
            rmse = np.sqrt(mean_squared_error(targets[:, i], predictions[:, i]))
            mape = np.mean(np.abs((targets[:, i] - predictions[:, i]) / targets[:, i])) * 100
            
            metrics[f"mae_{horizon}h"] = mae
            metrics[f"rmse_{horizon}h"] = rmse
            metrics[f"mape_{horizon}h"] = mape
        
        return metrics
    
    async def _save_model(self, city: str, horizons: List[int], window_size: int) -> None:
        """Save the trained model."""
        try:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M")
            model_dir = Path(self.settings.MODEL_REGISTRY_PATH) / f"{timestamp}_{city}"
            model_dir.mkdir(parents=True, exist_ok=True)
            
            # Save model
            model_path = model_dir / "model.pth"
            torch.save(self.model.state_dict(), model_path)
            
            # Save scaler
            scaler_path = model_dir / "scaler.pkl"
            with open(scaler_path, 'wb') as f:
                pickle.dump(self.scaler, f)
            
            logger.info(f"Model saved to {model_dir}")
            
        except Exception as e:
            logger.error(f"Failed to save model: {e}")
            raise
    
    async def _save_results(self, results: Dict[str, Any], city: str) -> None:
        """Save training results."""
        try:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M")
            model_dir = Path(self.settings.MODEL_REGISTRY_PATH) / f"{timestamp}_{city}"
            model_dir.mkdir(parents=True, exist_ok=True)
            
            # Save results
            results_path = model_dir / "results.json"
            with open(results_path, 'w') as f:
                json.dump(results, f, indent=2)
            
            logger.info(f"Results saved to {results_path}")
            
        except Exception as e:
            logger.error(f"Failed to save results: {e}")
            raise


async def main():
    """Main training function."""
    parser = argparse.ArgumentParser(description="BreatheWise Model Training")
    parser.add_argument("--city", required=True, help="City name")
    parser.add_argument("--input", required=True, help="Input data file path")
    parser.add_argument("--horizons", nargs="+", type=int, default=[6, 12, 24], help="Prediction horizons")
    parser.add_argument("--window", type=int, default=72, help="Input window size")
    parser.add_argument("--epochs", type=int, default=50, help="Number of epochs")
    parser.add_argument("--batch", type=int, default=64, help="Batch size")
    parser.add_argument("--patience", type=int, default=7, help="Early stopping patience")
    
    args = parser.parse_args()
    
    # Configure logging
    logger.remove()
    logger.add(
        sys.stdout,
        format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>",
        level="INFO"
    )
    
    try:
        trainer = ModelTrainer()
        results = await trainer.train(
            city=args.city,
            input_file=args.input,
            horizons=args.horizons,
            window_size=args.window,
            epochs=args.epochs,
            batch_size=args.batch,
            patience=args.patience
        )
        
        logger.info("Training completed successfully!")
        
    except Exception as e:
        logger.error(f"Training failed: {e}")
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
