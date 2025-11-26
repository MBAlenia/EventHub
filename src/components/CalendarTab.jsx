import React, { useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';

const CalendarTab = ({ events, selectedDate, setSelectedDate, showError }) => {
  const { t } = useTranslation();
  const daysInMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1).getDay();
  const days = [];
  
  // Add empty cells for days before the first day of the month
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="p-2 border border-gray-100"></div>);
  }
  
  // Add cells for each day of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day);
    const isToday = date.toDateString() === new Date().toDateString();
    const eventsForDay = events.filter(event => 
      new Date(event.date).toDateString() === date.toDateString()
    );
    
    days.push(
      <div 
        key={day} 
        className={`p-2 border border-gray-100 min-h-24 ${isToday ? 'bg-blue-50' : ''}`}
      >
        <div className={`text-sm font-medium ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
          {day}
        </div>
        <div className="mt-1 space-y-1">
          {eventsForDay.slice(0, 2).map(event => (
            <div 
              key={event.id} 
              className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded truncate"
              title={event.title}
            >
              {event.title}
            </div>
          ))}
          {eventsForDay.length > 2 && (
            <div className="text-xs text-gray-500">
              +{eventsForDay.length - 2} {t('calendar.more')}
            </div>
          )}
        </div>
      </div>
    );
  }
  
  // Function to export calendar as iCal
  const exportToICal = () => {
    // Filter events for the current month
    const monthEvents = events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate.getMonth() === selectedDate.getMonth() && 
             eventDate.getFullYear() === selectedDate.getFullYear();
    });
    
    if (monthEvents.length === 0) {
      if (typeof showError === 'function') {
        showError(t('calendar.error'), t('calendar.noEventsToExport'));
      } else {
        console.error(t('calendar.noEventsToExport'));
      }
      return;
    }
    
    // Generate iCal content
    let icalContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EventHub//Calendar//EN',
      'CALSCALE:GREGORIAN'
    ];
    
    monthEvents.forEach(event => {
      const eventDate = new Date(event.date);
      const eventTime = event.time ? event.time : '00:00:00';
      const startDateTime = `${eventDate.toISOString().split('T')[0]}T${eventTime.replace(/:/g, '')}Z`;
      
      // For simplicity, we'll set end time to 1 hour after start
      const endDate = new Date(eventDate);
      endDate.setHours(endDate.getHours() + 1);
      const endDateTime = endDate.toISOString().split('T')[0] + 'T' + 
                          endDate.toTimeString().slice(0, 8).replace(/:/g, '') + 'Z';
      
      icalContent = icalContent.concat([
        'BEGIN:VEVENT',
        `UID:${event.id}@eventhub.local`,
        `DTSTART:${startDateTime}`,
        `DTEND:${endDateTime}`,
        `SUMMARY:${event.title}`,
        `DESCRIPTION:${event.description || ''}`,
        `LOCATION:${event.location || ''}`,
        'END:VEVENT'
      ]);
    });
    
    icalContent.push('END:VCALENDAR');
    
    // Create and download the file
    const blob = new Blob([icalContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `eventhub-calendar-${selectedDate.getFullYear()}-${selectedDate.getMonth() + 1}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    if (typeof showError === 'function') {
      showError(t('calendar.success'), t('calendar.eventsExported', { count: monthEvents.length }));
    } else {
      console.log(t('calendar.eventsExported', { count: monthEvents.length }));
    }
  };
  
  // Get month name in the selected language
  const getMonthName = () => {
    return selectedDate.toLocaleDateString(t('calendar.locale'), { month: 'long', year: 'numeric' });
  };
  
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {getMonthName()}
        </h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1))}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setSelectedDate(new Date())}
            className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg"
          >
            {t('calendar.today')}
          </button>
          <button 
            onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1))}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ChevronRightIcon className="w-5 h-5" />
          </button>
          <button 
            onClick={exportToICal}
            className="flex items-center gap-1 px-3 py-2 text-sm bg-green-600 text-white hover:bg-green-700 rounded-lg"
          >
            <DownloadIcon className="w-4 h-4" />
            {t('calendar.export')}
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-1 mb-2">
        {t('calendar.days').map(day => (
          <div key={day} className="p-2 text-center text-sm font-medium text-gray-500 bg-gray-50">
            {day}
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {days}
      </div>
    </div>
  );
};

export default CalendarTab;