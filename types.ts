
export interface Reading {
  id: string;
  date: string;
  value: number; // in kWh
  photoDataUrl: string | null;
  usage: number; // calculated kWh since last reading
}

export interface Bill {
  id: string;
  startDate: string;
  endDate: string;
  billedKwh: number;
  amount: number;
  fileName: string | null;
  fileDataUrl: string | null;
  isEstimated?: boolean;
}

export interface RateTier {
  upToKwh: number;
  rate: number;
}

export interface TimeOfUseRate {
  name: string; // e.g., "Peak", "Off-Peak"
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
  rate: number;
}

export interface RateStructure {
  type: 'flat' | 'tiered' | 'tou';
  flatRate?: number;
  tiers?: RateTier[];
  timeOfUse?: TimeOfUseRate[];
  demandCharge?: number; // per kW
}

export enum AlertType {
  Overcharge = 'Audit Alert',
  Undercharge = 'Info',
  UsageSpike = 'Usage Spike',
  Info = 'Info',
  EstimatedBillViolation = 'Legal Alert: Estimated Bill',
  ColdWeatherRule = 'Legal Alert: Cold Weather',
  ScamAlert = 'Community Alert: Scam',
  RateHikeNotice = 'Market Alert: Rate Hike',
}

export interface Alert {
  id: string;
  type: AlertType;
  date: string;
  message: string;
}

export interface MapEvent {
  id: string;
  type: 'outage' | 'rateHike' | 'scam';
  title: string;
  description: string;
  location: string;
  coordinates: { top: string; left: string; };
}
