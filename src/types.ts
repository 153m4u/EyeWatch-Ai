export interface CameraSource {
  id: string;
  name: string;
  url?: string;
}

export interface CardConfig {
  sourceId: string;
}

export interface DetectionResult {
  isHumanDetected: boolean;
  confidence: number;
  reasoning: string;
  objectsFound: string[];
  bounds?: BoundingBox[]; // Normalized coordinates [yMin, xMin, yMax, xMax]
}

export interface BoundingBox {
  box_2d: [number, number, number, number];
  label: string;
}

export interface CCTVNotification {
  id: string;
  timestamp: Date;
  imageUrl: string;
  result?: DetectionResult;
  status: 'pending' | 'analyzing' | 'completed' | 'error';
}
