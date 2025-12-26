export interface CalendarAccount {
  id: number;
  accountEmail: string;
  accountName?: string;
  isActive: boolean;
  color?: string;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  accountId: number;
  title: string;
  description?: string;
  location?: string;
  start: string;
  end: string;
  allDay: boolean;
  recurring: boolean;
  color?: string;
}

export interface CreateCalendarEventRequest {
  accountId: number;
  title: string;
  description?: string;
  location?: string;
  start: string;
  end: string;
  allDay?: boolean;
}

export interface UpdateCalendarEventRequest {
  title?: string;
  description?: string;
  location?: string;
  start?: string;
  end?: string;
  allDay?: boolean;
}

export interface CalendarSyncStatus {
  accountId: number;
  lastSync: string;
  status: 'success' | 'failed' | 'syncing';
  error?: string;
}
