import mongoose, { Document, Schema } from 'mongoose';

export interface IAQIData extends Document {
  city: string;
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  co: number;
  so2: number;
  timestamp: Date;
  location: {
    lat: number;
    lng: number;
  };
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const AQIDataSchema = new Schema<IAQIData>({
  city: {
    type: String,
    required: true,
    index: true,
  },
  aqi: {
    type: Number,
    required: true,
    min: 0,
    max: 500,
  },
  pm25: {
    type: Number,
    required: true,
    min: 0,
  },
  pm10: {
    type: Number,
    required: true,
    min: 0,
  },
  no2: {
    type: Number,
    required: true,
    min: 0,
  },
  o3: {
    type: Number,
    required: true,
    min: 0,
  },
  co: {
    type: Number,
    required: true,
    min: 0,
  },
  so2: {
    type: Number,
    required: true,
    min: 0,
  },
  timestamp: {
    type: Date,
    required: true,
    index: true,
  },
  location: {
    lat: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },
    lng: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
  },
  source: {
    type: String,
    required: true,
    enum: ['openaq', 'manual', 'prediction'],
  },
}, {
  timestamps: true,
});

// Compound indexes for efficient queries
AQIDataSchema.index({ city: 1, timestamp: -1 });
AQIDataSchema.index({ timestamp: -1 });
AQIDataSchema.index({ 'location.lat': 1, 'location.lng': 1 });

// TTL index to automatically delete old data (keep 1 year)
AQIDataSchema.index({ timestamp: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });

export const AQIData = mongoose.model<IAQIData>('AQIData', AQIDataSchema);
