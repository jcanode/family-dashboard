import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchApi, putApi, postApi } from '@/services/api';
import Header from '@/components/common/Header';
import { Card, LoadingSpinner } from '@/components/common';
import { cn } from '@/utils/cn';

interface Settings {
  location: string;
  temperatureUnit: string;
  timeFormat: string;
  theme: string;
}

interface CalendarAccount {
  id: number;
  accountEmail: string;
  accountName?: string;
  isActive: boolean;
  color?: string;
}

export default function Admin() {
  return (
    <div className="min-h-screen pb-8">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">Settings</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <LocationSettings />
          <CalendarSettings />
          <SmartHomeSettings />
          <DisplaySettings />
        </div>
      </main>
    </div>
  );
}

function LocationSettings() {
  const queryClient = useQueryClient();
  const [location, setLocation] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => fetchApi<Settings>('/settings'),
  });

  // Initialize location from settings
  if (settings && !initialized) {
    setLocation(settings.location || '');
    setInitialized(true);
  }

  const updateMutation = useMutation({
    mutationFn: (value: string) => putApi('/settings/location', { value }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      queryClient.invalidateQueries({ queryKey: ['weather'] });
      setIsEditing(false);
    },
  });

  if (isLoading) {
    return (
      <Card title="Location">
        <LoadingSpinner />
      </Card>
    );
  }

  return (
    <Card title="Location" className="h-fit">
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        Set your location for weather forecasts
      </p>

      {isEditing ? (
        <div className="space-y-3">
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City, State or City, Country"
            className="input"
            autoFocus
          />
          <div className="flex space-x-2">
            <button
              onClick={() => updateMutation.mutate(location)}
              disabled={updateMutation.isPending}
              className="btn-primary"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={() => {
                setLocation(settings?.location || '');
                setIsEditing(false);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">{settings?.location || 'Not set'}</div>
          </div>
          <button
            onClick={() => setIsEditing(true)}
            className="btn-secondary"
          >
            Edit
          </button>
        </div>
      )}
    </Card>
  );
}

function CalendarSettings() {
  const queryClient = useQueryClient();

  const { data: accounts, isLoading } = useQuery({
    queryKey: ['calendar-accounts'],
    queryFn: () => fetchApi<CalendarAccount[]>('/calendar/accounts'),
  });

  const connectMutation = useMutation({
    mutationFn: () => postApi<{ authUrl: string }>('/calendar/connect'),
    onSuccess: (data) => {
      // Redirect to Google OAuth
      window.location.href = data.authUrl;
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: (id: number) => postApi(`/calendar/accounts/${id}/disconnect`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-accounts'] });
    },
  });

  if (isLoading) {
    return (
      <Card title="Google Calendar">
        <LoadingSpinner />
      </Card>
    );
  }

  const accountList = accounts || [];

  return (
    <Card title="Google Calendar" className="h-fit">
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        Connect your Google Calendar to see events on the dashboard
      </p>

      {accountList.length > 0 ? (
        <div className="space-y-3 mb-4">
          {accountList.map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: account.color || '#4285f4' }}
                />
                <div>
                  <div className="font-medium">{account.accountEmail}</div>
                  {account.accountName && (
                    <div className="text-sm text-gray-500">{account.accountName}</div>
                  )}
                </div>
              </div>
              <button
                onClick={() => disconnectMutation.mutate(account.id)}
                disabled={disconnectMutation.isPending}
                className="text-red-500 hover:text-red-600 text-sm"
              >
                Disconnect
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-4 text-gray-500 dark:text-gray-400 mb-4">
          No calendars connected
        </div>
      )}

      <button
        onClick={() => connectMutation.mutate()}
        disabled={connectMutation.isPending}
        className="btn-primary w-full"
      >
        <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M12 0C5.372 0 0 5.373 0 12s5.372 12 12 12c6.627 0 12-5.373 12-12S18.627 0 12 0zm.14 19.018c-3.868 0-7-3.14-7-7.018 0-3.878 3.132-7.018 7-7.018 1.89 0 3.47.697 4.682 1.829l-1.974 1.978v-.004c-.735-.702-1.667-1.062-2.708-1.062-2.31 0-4.187 1.956-4.187 4.273 0 2.315 1.877 4.277 4.187 4.277 2.096 0 3.522-1.202 3.816-2.852H12.14v-2.737h6.585c.088.47.135.96.135 1.474 0 4.01-2.677 6.86-6.72 6.86z"
          />
        </svg>
        {connectMutation.isPending ? 'Connecting...' : 'Connect Google Calendar'}
      </button>
    </Card>
  );
}

function SmartHomeSettings() {
  const queryClient = useQueryClient();
  const [showAddDevice, setShowAddDevice] = useState(false);
  const [deviceName, setDeviceName] = useState('');
  const [deviceType, setDeviceType] = useState<'light' | 'audio'>('light');

  const { data: devices, isLoading } = useQuery({
    queryKey: ['smart-home-devices'],
    queryFn: () => fetchApi<any[]>('/smart-home/devices'),
  });

  const connectAlexaMutation = useMutation({
    mutationFn: () => postApi<{ authUrl: string }>('/smart-home/connect'),
    onSuccess: (data) => {
      window.location.href = data.authUrl;
    },
  });

  const discoverMutation = useMutation({
    mutationFn: () => postApi('/smart-home/discover'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['smart-home-devices'] });
    },
  });

  if (isLoading) {
    return (
      <Card title="Smart Home">
        <LoadingSpinner />
      </Card>
    );
  }

  const deviceList = devices || [];

  return (
    <Card title="Smart Home" className="h-fit">
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        Connect your Alexa account to control smart devices
      </p>

      {deviceList.length > 0 ? (
        <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
          {deviceList.map((device: any) => (
            <div
              key={device.id}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                <div className={cn(
                  'w-3 h-3 rounded-full',
                  device.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
                )} />
                <div>
                  <div className="font-medium">{device.name}</div>
                  <div className="text-sm text-gray-500 capitalize">{device.type}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-4 text-gray-500 dark:text-gray-400 mb-4">
          No devices connected
        </div>
      )}

      <div className="space-y-2">
        <button
          onClick={() => connectAlexaMutation.mutate()}
          disabled={connectAlexaMutation.isPending}
          className="btn-primary w-full"
        >
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
          {connectAlexaMutation.isPending ? 'Connecting...' : 'Connect Alexa'}
        </button>

        {deviceList.length > 0 && (
          <button
            onClick={() => discoverMutation.mutate()}
            disabled={discoverMutation.isPending}
            className="btn-secondary w-full"
          >
            {discoverMutation.isPending ? 'Discovering...' : 'Discover New Devices'}
          </button>
        )}
      </div>
    </Card>
  );
}

function DisplaySettings() {
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => fetchApi<Settings>('/settings'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) =>
      putApi(`/settings/${key}`, { value }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
  });

  if (isLoading) {
    return (
      <Card title="Display Settings">
        <LoadingSpinner />
      </Card>
    );
  }

  return (
    <Card title="Display Settings" className="h-fit">
      <div className="space-y-4">
        {/* Temperature Unit */}
        <div>
          <label className="block text-sm font-medium mb-2">Temperature Unit</label>
          <div className="flex space-x-2">
            <button
              onClick={() => updateMutation.mutate({ key: 'temperatureUnit', value: 'fahrenheit' })}
              className={cn(
                'btn flex-1',
                settings?.temperatureUnit === 'fahrenheit'
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700'
              )}
            >
              °F
            </button>
            <button
              onClick={() => updateMutation.mutate({ key: 'temperatureUnit', value: 'celsius' })}
              className={cn(
                'btn flex-1',
                settings?.temperatureUnit === 'celsius'
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700'
              )}
            >
              °C
            </button>
          </div>
        </div>

        {/* Time Format */}
        <div>
          <label className="block text-sm font-medium mb-2">Time Format</label>
          <div className="flex space-x-2">
            <button
              onClick={() => updateMutation.mutate({ key: 'timeFormat', value: '12h' })}
              className={cn(
                'btn flex-1',
                settings?.timeFormat === '12h'
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700'
              )}
            >
              12 Hour
            </button>
            <button
              onClick={() => updateMutation.mutate({ key: 'timeFormat', value: '24h' })}
              className={cn(
                'btn flex-1',
                settings?.timeFormat === '24h'
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700'
              )}
            >
              24 Hour
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}
