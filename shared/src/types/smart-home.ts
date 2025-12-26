export type DeviceType = 'light' | 'audio' | 'thermostat' | 'switch' | 'other';
export type DeviceStatus = 'online' | 'offline' | 'unknown';

export interface SmartDevice {
  id: string;
  name: string;
  type: DeviceType;
  room?: string;
  status: DeviceStatus;
  capabilities: string[];
}

export interface LightDevice extends SmartDevice {
  type: 'light';
  state: {
    on: boolean;
    brightness?: number;
    color?: string;
    colorTemperature?: number;
  };
}

export interface AudioDevice extends SmartDevice {
  type: 'audio';
  state: {
    playing: boolean;
    volume: number;
    muted: boolean;
    currentTrack?: string;
    artist?: string;
  };
}

export interface SmartScene {
  id: number;
  name: string;
  alexaSceneId?: string;
  isFavorite: boolean;
  createdAt: string;
}

export interface DeviceCommand {
  deviceId: string;
  command: string;
  value?: string | number | boolean;
}

export interface LightControlRequest {
  power?: boolean;
  brightness?: number;
  color?: string;
  colorTemperature?: number;
}

export interface AudioControlRequest {
  playback?: 'play' | 'pause' | 'stop' | 'next' | 'previous';
  volume?: number;
  mute?: boolean;
}
