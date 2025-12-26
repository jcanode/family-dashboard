import { useState } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import WeatherWidget from '@/components/weather/WeatherWidget';
import TodoWidget from '@/components/todo/TodoWidget';
import GroceryWidget from '@/components/grocery/GroceryWidget';
import CalendarWidget from '@/components/calendar/CalendarWidget';
import SmartHomeWidget from '@/components/smart-home/SmartHomeWidget';
import Header from '@/components/common/Header';

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());

  return (
    <div className="min-h-screen pb-8">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Weather Widget - Full width on mobile, 1/3 on large screens */}
          <div className="lg:col-span-1">
            <WeatherWidget selectedDate={selectedDate} />
          </div>

          {/* Calendar Widget - Takes 2 columns on large screens */}
          <div className="lg:col-span-2">
            <CalendarWidget selectedDate={selectedDate} onDateChange={setSelectedDate} />
          </div>

          {/* Todo Widget */}
          <div className="lg:col-span-1">
            <TodoWidget />
          </div>

          {/* Grocery Widget */}
          <div className="lg:col-span-1">
            <GroceryWidget />
          </div>

          {/* Smart Home Widget */}
          <div className="lg:col-span-1">
            <SmartHomeWidget />
          </div>
        </div>
      </main>
    </div>
  );
}
