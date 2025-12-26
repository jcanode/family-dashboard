import { useQuery } from '@tanstack/react-query';
import { fetchApi } from '@/services/api';
import { Card, LoadingSpinner, ErrorDisplay } from '@/components/common';
import type { CalendarEvent } from '@family-dashboard/shared';
import dayjs, { Dayjs } from 'dayjs';
import { cn } from '@/utils/cn';

interface CalendarWidgetProps {
  selectedDate: Dayjs;
  onDateChange: (date: Dayjs) => void;
}

export default function CalendarWidget({ selectedDate, onDateChange }: CalendarWidgetProps) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['calendar-events', selectedDate.format('YYYY-MM-DD')],
    queryFn: () => {
      const from = selectedDate.startOf('day').toISOString();
      const to = selectedDate.endOf('day').toISOString();
      return fetchApi<CalendarEvent[]>(`/calendar/events?from=${from}&to=${to}`);
    },
    refetchInterval: 1000 * 60 * 15, // 15 minutes
  });

  const goToPrevDay = () => onDateChange(selectedDate.subtract(1, 'day'));
  const goToNextDay = () => onDateChange(selectedDate.add(1, 'day'));
  const goToToday = () => onDateChange(dayjs());

  const isToday = selectedDate.isSame(dayjs(), 'day');

  const title = isToday ? "Today's Schedule" : selectedDate.format('dddd');

  const dateNavigation = (
    <div className="flex items-center space-x-2">
      <button
        onClick={goToPrevDay}
        className={cn(
          'p-1.5 rounded-lg transition-colors',
          'hover:bg-gray-100 dark:hover:bg-gray-700',
          'focus:outline-none focus:ring-2 focus:ring-primary-400'
        )}
        aria-label="Previous day"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={goToToday}
        className={cn(
          'px-2 py-1 text-sm rounded-lg transition-colors min-w-[120px]',
          isToday
            ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
            : 'hover:bg-gray-100 dark:hover:bg-gray-700'
        )}
      >
        {selectedDate.format('MMM D, YYYY')}
      </button>
      <button
        onClick={goToNextDay}
        className={cn(
          'p-1.5 rounded-lg transition-colors',
          'hover:bg-gray-100 dark:hover:bg-gray-700',
          'focus:outline-none focus:ring-2 focus:ring-primary-400'
        )}
        aria-label="Next day"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );

  if (isLoading) {
    return (
      <Card className="widget" title={title} action={dateNavigation}>
        <LoadingSpinner className="h-32" />
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="widget" title={title} action={dateNavigation}>
        <ErrorDisplay message="Failed to load calendar" onRetry={() => refetch()} />
      </Card>
    );
  }

  const events = data || [];

  return (
    <Card
      className="widget"
      title={title}
      action={dateNavigation}
    >
      {events.length === 0 ? (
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
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <p>No events on {selectedDate.format('MMMM D')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((event) => (
            <div
              key={event.id}
              className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50"
            >
              <div
                className="w-1 h-full min-h-[40px] rounded-full"
                style={{ backgroundColor: event.color || '#0ea5e9' }}
              />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 dark:text-white truncate">
                  {event.title}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {event.allDay
                    ? 'All day'
                    : `${dayjs(event.start).format('h:mm A')} - ${dayjs(event.end).format('h:mm A')}`}
                </div>
                {event.location && (
                  <div className="text-sm text-gray-400 dark:text-gray-500 truncate">
                    {event.location}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
