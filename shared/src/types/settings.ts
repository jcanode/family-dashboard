export interface Setting {
  key: string;
  value: string;
  updatedAt: string;
}

export interface AppSettings {
  location: string;
  temperatureUnit: 'celsius' | 'fahrenheit';
  timeFormat: '12h' | '24h';
  dateFormat: string;
  theme: 'light' | 'dark' | 'auto';
  refreshInterval: number;
}

export interface UpdateSettingRequest {
  value: string;
}
