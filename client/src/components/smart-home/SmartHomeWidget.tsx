import { useQuery } from '@tanstack/react-query';
import { fetchApi } from '@/services/api';
import { Card, LoadingSpinner, ErrorDisplay } from '@/components/common';
import { cn } from '@/utils/cn';
import type { SmartDevice, SmartScene } from '@family-dashboard/shared';

export default function SmartHomeWidget() {
  const { data: devices, isLoading: devicesLoading, error: devicesError, refetch: refetchDevices } = useQuery({
    queryKey: ['smart-home-devices'],
    queryFn: () => fetchApi<SmartDevice[]>('/smart-home/devices'),
  });

  const { data: scenes } = useQuery({
    queryKey: ['smart-home-scenes'],
    queryFn: () => fetchApi<SmartScene[]>('/smart-home/scenes'),
  });

  if (devicesLoading) {
    return (
      <Card className="widget" title="Smart Home">
        <LoadingSpinner className="h-32" />
      </Card>
    );
  }

  if (devicesError) {
    return (
      <Card className="widget" title="Smart Home">
        <ErrorDisplay message="Failed to load devices" onRetry={() => refetchDevices()} />
      </Card>
    );
  }

  const deviceList = devices || [];
  const sceneList = scenes || [];

  return (
    <Card
      className="widget"
      title="Smart Home"
      action={
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {deviceList.length} devices
        </span>
      }
    >
      {deviceList.length === 0 && sceneList.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <svg
            className="w-12 h-12 mx-auto mb-4 opacity-50"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
            />
          </svg>
          <p>No devices connected</p>
          <p className="text-sm mt-1">Connect Alexa to control your smart home</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Quick Scenes */}
          {sceneList.length > 0 && (
            <div>
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                Quick Scenes
              </div>
              <div className="grid grid-cols-2 gap-2">
                {sceneList.slice(0, 4).map((scene) => (
                  <button
                    key={scene.id}
                    className={cn(
                      'p-3 rounded-lg text-left',
                      'bg-gray-100 dark:bg-gray-700',
                      'hover:bg-gray-200 dark:hover:bg-gray-600',
                      'transition-colors'
                    )}
                  >
                    <div className="text-sm font-medium">{scene.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Devices */}
          {deviceList.length > 0 && (
            <div>
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                Devices
              </div>
              <div className="space-y-2">
                {deviceList.slice(0, 4).map((device) => (
                  <div
                    key={device.id}
                    className={cn(
                      'flex items-center justify-between p-3 rounded-lg',
                      'bg-gray-50 dark:bg-gray-700/50'
                    )}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={cn(
                        'w-3 h-3 rounded-full',
                        device.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
                      )} />
                      <div>
                        <div className="text-sm font-medium">{device.name}</div>
                        {device.room && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {device.room}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      {device.type}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
