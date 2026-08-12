'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, Tag } from 'lucide-react';

export default function CalendarView() {
  const { events, addCalendarEvent } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date(2025, 4, 1)); // Default to May 2025 as in design
  const [activeTab, setActiveTab] = useState<'month' | 'week'>('month');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Event Form Fields
  const [eventTitle, setEventTitle] = useState('');
  const [eventTime, setEventTime] = useState('10:00');
  const [eventColor, setEventColor] = useState<'yellow' | 'blue' | 'green' | 'purple'>('yellow');
  const [selectedDayNum, setSelectedDayNum] = useState<number | null>(null);

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const weekDays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Helper to determine calendar squares
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => {
    // Adjust so Monday is 0 and Sunday is 6
    let day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const totalDays = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  // Grid list construction
  const calendarDays: (number | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarDays.push(null);
  }
  for (let d = 1; d <= totalDays; d++) {
    calendarDays.push(d);
  }

  // Handle month changes
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  const openAddEvent = (day: number) => {
    setSelectedDayNum(day);
    setIsAddModalOpen(true);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle || selectedDayNum === null) return;

    // ISO Format YYYY-MM-DD
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDayNum).padStart(2, '0')}`;
    
    addCalendarEvent({
      title: eventTitle,
      date: dateStr,
      time: eventTime,
      color: eventColor
    });

    // Reset and Close
    setEventTitle('');
    setEventTime('10:00');
    setEventColor('yellow');
    setIsAddModalOpen(false);
    setSelectedDayNum(null);
  };

  // Filter events for active month
  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => e.date === dateStr);
  };

  // Color schemas matching Image 4
  const colorClasses = {
    yellow: 'bg-amber-100 text-amber-900 border-amber-300',
    blue: 'bg-blue-100 text-blue-900 border-blue-300',
    green: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    purple: 'bg-purple-100 text-purple-900 border-purple-300',
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto" id="calendar-workspace">
      
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm">
        <div className="flex items-center gap-3">
          <button 
            onClick={handlePrevMonth}
            className="p-2 border border-stone-200 hover:bg-stone-50 rounded-xl transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <h2 className="font-display text-xl font-extrabold text-stone-900 min-w-[140px] text-center">
            {months[month]} {year}
          </h2>

          <button 
            onClick={handleNextMonth}
            className="p-2 border border-stone-200 hover:bg-stone-50 rounded-xl transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* View toggles matching image */}
        <div className="flex items-center gap-2">
          <div className="flex border border-stone-200 rounded-xl overflow-hidden p-1 bg-stone-50">
            <button
              onClick={() => setActiveTab('week')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
                activeTab === 'week' ? 'bg-white text-stone-950 shadow-sm' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Semana
            </button>
            <button
              onClick={() => setActiveTab('month')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
                activeTab === 'month' ? 'bg-white text-stone-950 shadow-sm' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Mês
            </button>
          </div>

          <button
            onClick={handleToday}
            className="px-4 py-2 border border-stone-200 hover:bg-stone-50 font-display text-xs font-bold rounded-xl transition"
          >
            Hoje
          </button>
        </div>
      </div>

      {/* Calendar Month Grid */}
      <div className="bg-white border border-stone-200/80 rounded-2xl overflow-hidden shadow-sm">
        {/* Days labels */}
        <div className="grid grid-cols-7 border-b border-stone-100 bg-stone-50/50">
          {weekDays.map((d) => (
            <div key={d} className="py-3 text-center text-xs font-extrabold uppercase tracking-wider text-stone-400">
              {d}
            </div>
          ))}
        </div>

        {/* Grid Days squares */}
        <div className="grid grid-cols-7 grid-rows-5 auto-rows-[110px] min-h-[500px]">
          {calendarDays.map((day, index) => {
            const dayEvents = day ? getEventsForDay(day) : [];
            return (
              <div
                key={index}
                onClick={() => day && openAddEvent(day)}
                className={`border-r border-b border-stone-100 p-2 flex flex-col justify-between transition-colors relative group ${
                  day ? 'hover:bg-stone-50/40 cursor-pointer' : 'bg-stone-50/20'
                }`}
              >
                {day ? (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-extrabold text-stone-600 font-display">
                        {day}
                      </span>
                      <Plus className="w-3.5 h-3.5 text-stone-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    
                    {/* Events list tags in square */}
                    <div className="mt-1 space-y-1 flex-1 overflow-y-auto max-h-[72px] scrollbar-none">
                      {dayEvents.map((evt) => (
                        <div
                          key={evt.id}
                          className={`px-2 py-1 text-[10px] leading-tight font-extrabold border rounded-md truncate ${colorClasses[evt.color]}`}
                          title={`${evt.title} - ${evt.time}`}
                        >
                          <p className="font-semibold">{evt.title}</p>
                          <p className="opacity-80 text-[8px]">{evt.time}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Empty notification card when database starts completely fresh */}
      {events.length === 0 && (
        <div className="p-6 bg-amber-50/40 border border-dashed border-amber-200/60 rounded-2xl text-center">
          <p className="text-sm font-medium text-amber-800">
            A sua agenda está limpa. Clique em qualquer quadrado do calendário para agendar a sua primeira audição ou reunião!
          </p>
        </div>
      )}

      {/* Add Event Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-stone-200 shadow-2xl overflow-hidden p-6 space-y-6">
            <h3 className="font-display text-lg font-bold text-stone-900 border-b border-stone-100 pb-3 flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-gold-500" />
              Agendar para o dia {selectedDayNum} de {months[month]}
            </h3>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                  Título do Evento
                </label>
                <input
                  type="text"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="ex: Audição Comercial, Reunião com Diretor"
                  className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Hora
                  </label>
                  <input
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Cor do Marcador
                  </label>
                  <select
                    value={eventColor}
                    onChange={(e) => setEventColor(e.target.value as any)}
                    className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
                  >
                    <option value="yellow">Amarelo (Audições)</option>
                    <option value="blue">Azul (Reuniões)</option>
                    <option value="green">Verde (Ensaios)</option>
                    <option value="purple">Roxo (Gravações)</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 px-4 border border-stone-200 hover:bg-stone-50 font-display text-sm font-semibold rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-sm font-bold rounded-xl transition shadow-md shadow-gold-500/10"
                >
                  Confirmar Agendamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
