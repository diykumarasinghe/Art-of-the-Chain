'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Tag } from 'lucide-react';
import { Order } from '../../types';

interface AdminCalendarViewProps {
  orders: Order[];
}

interface CalendarEvent {
  orderId: string;
  type: 'CREATED' | 'STATUS_CHANGE';
  status: string;
  customerName: string;
  time: string;
  note?: string;
}

export default function AdminCalendarView({ orders }: AdminCalendarViewProps) {
  // Calendar state
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  // Month navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Helper to extract events for a specific day
  const getEventsForDate = (date: Date): CalendarEvent[] => {
    const events: CalendarEvent[] = [];
    const targetStr = date.toDateString();

    orders.forEach(order => {
      // 1. Order created date event
      const createdDate = new Date(order.createdAt);
      if (createdDate.toDateString() === targetStr) {
        events.push({
          orderId: order.id,
          type: 'CREATED',
          status: 'PENDING_REVIEW',
          customerName: order.customerName,
          time: createdDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          note: `New custom doll request submitted.`
        });
      }

      // 2. Status History changes dates events
      if (order.statusHistory && Array.isArray(order.statusHistory)) {
        order.statusHistory.forEach(history => {
          const changedDate = new Date(history.changedAt);
          if (changedDate.toDateString() === targetStr) {
            events.push({
              orderId: order.id,
              type: 'STATUS_CHANGE',
              status: history.status,
              customerName: order.customerName,
              time: changedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              note: history.note || `Order status updated to ${history.status.replace(/_/g, ' ')}.`
            });
          }
        });
      }
    });

    return events;
  };

  // Days in month calculation
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // Day of week (0-6)

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyPreCells = Array.from({ length: firstDayIndex }, (_, i) => i);

  // Month name formatting
  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  // Selected date events
  const selectedEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  return (
    <div 
      className="bg-white border rounded-3xl p-6 shadow-sm space-y-5 flex flex-col md:flex-row gap-6 md:gap-8 items-start justify-between"
      style={{ borderColor: '#F3D7FF' }}
    >
      {/* Calendar Area */}
      <div className="flex-1 w-full max-w-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-display text-xs font-extrabold text-purple-text flex items-center gap-1.5 uppercase tracking-wider">
            <CalendarIcon className="h-4.5 w-4.5 text-purple-primary" /> Fulfillments Calendar
          </h3>
          <div className="flex items-center gap-1">
            <button 
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg border border-lilac hover:bg-lavender/25 text-purple-text cursor-pointer transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="text-xs font-bold text-purple-text px-2 min-w-[80px] text-center uppercase tracking-wide">
              {monthName} {year}
            </span>
            <button 
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg border border-lilac hover:bg-lavender/25 text-purple-text cursor-pointer transition-colors"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-purple-text/50 uppercase tracking-widest mb-1.5">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {/* Empty prepended cells */}
          {emptyPreCells.map(idx => (
            <div key={`empty-${idx}`} className="h-9 w-9" />
          ))}

          {/* Actual days cells */}
          {daysArray.map(day => {
            const thisDate = new Date(year, month, day);
            const isSelected = selectedDate && selectedDate.toDateString() === thisDate.toDateString();
            const isToday = new Date().toDateString() === thisDate.toDateString();
            const events = getEventsForDate(thisDate);
            const hasEvents = events.length > 0;

            return (
              <button
                key={`day-${day}`}
                onClick={() => setSelectedDate(thisDate)}
                className="h-9 w-9 relative rounded-xl flex items-center justify-center font-bold text-xs transition-all cursor-pointer hover:bg-lavender/20"
                style={{
                  background: isSelected 
                    ? '#9B4DE0' 
                    : isToday 
                    ? '#FDEAF3' 
                    : 'transparent',
                  color: isSelected 
                    ? 'white' 
                    : isToday 
                    ? '#E978A7' 
                    : '#3F2A56',
                  border: isToday && !isSelected 
                    ? '1.5px solid #E978A7' 
                    : '1px solid transparent',
                }}
              >
                {day}
                {hasEvents && !isSelected && (
                  <span 
                    className="absolute bottom-1 h-1.5 w-1.5 rounded-full" 
                    style={{ background: isToday ? '#E978A7' : '#9B4DE0' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Events Description List */}
      <div className="flex-1 w-full max-w-sm self-stretch flex flex-col justify-between">
        <div>
          <div className="border-b pb-2 mb-3" style={{ borderColor: '#F3D7FF' }}>
            <span className="text-[9px] font-extrabold text-[#E978A7] uppercase tracking-wider block">Timeline details for date</span>
            <h4 className="text-xs font-extrabold text-purple-text mt-0.5">
              {selectedDate ? selectedDate.toLocaleDateString('en-GB', { dateStyle: 'long' }) : 'No Date Selected'}
            </h4>
          </div>

          {selectedEvents.length === 0 ? (
            <p className="text-[10px] text-purple-text/45 font-bold uppercase tracking-wider py-8 text-center bg-cream/10 border border-dashed border-lilac/30 rounded-2xl">
              No milestones on this day.
            </p>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {selectedEvents.map((evt, idx) => (
                <div key={idx} className="p-3 bg-cream/15 border border-lilac/25 rounded-2xl text-[11px] font-semibold text-purple-text animate-fadeIn">
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-bold text-[9px] bg-[#F5EAF8] px-2 py-0.5 rounded-full border border-lilac/35 text-purple-primary uppercase tracking-wide">
                      {evt.type === 'CREATED' ? 'Placed' : 'Updated'}
                    </span>
                    <span className="text-[9px] text-purple-text/40 font-bold">{evt.time}</span>
                  </div>
                  <div className="mt-1.5 font-bold">
                    Order ID: <span className="text-purple-primary">{evt.orderId.toUpperCase()}</span> ({evt.customerName})
                  </div>
                  <div className="text-[10px] text-purple-text/60 font-semibold mt-0.5 leading-relaxed">
                    {evt.note}
                  </div>
                  {evt.type === 'STATUS_CHANGE' && (
                    <div className="mt-1 flex items-center gap-1 text-[9px] text-[#E978A7] font-bold uppercase">
                      <Tag className="h-3 w-3" /> Status: {evt.status.replace(/_/g, ' ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
