
export interface OBDSensorData {
  timestamp: number;
  rpm: number;
  speed: number;
  coolantTemp: number;
  load: number;
  fuelTrimShort: number;
  fuelTrimLong: number;
  maf: number;
  throttlePos: number;
  voltage: number;
  intakeTemp: number;
  activeBus?: 'HS-CAN' | 'MS-CAN' | 'SW-CAN';
}

export interface DiagnosticCode {
  code: string;
  description: string;
  category: 'Engine' | 'Transmission' | 'Chassis' | 'Body' | 'Network';
  status: 'Permanent' | 'Pending' | 'Historic';
}

export interface Prediction {
  component: string;
  probability: number;
  timeframe: string;
  reasoning: string;
}

export interface DiagnosticReport {
  summary: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  rootCause: string;
  recommendedActions: string[];
  estimatedCostRange: string;
  urgency: string;
  technicalAnalysis: string;
  predictions: Prediction[];
  proInsights?: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export enum ConnectionStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR'
}
