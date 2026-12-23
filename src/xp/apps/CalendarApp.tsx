import { useState } from 'react';
import type { Lang } from '../../data/portfolioData';
import { XP_I18N } from '../xpData';

interface CalendarAppProps {
  lang: Lang;
}

export function CalendarApp({ lang }: CalendarAppProps) {
  const t = XP_I18N[lang];
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Monday-first offset (0..6)
  const startOffset = (firstDay.getDay() + 6) % 7;

  const monthLabel = new Date(year, month, 1).toLocaleString(
    lang === 'vi' ? 'vi-VN' : 'en-US',
    { month: 'long', year: 'numeric' },
  );

  const goPrev = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const goNext = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
  };

  const cells: Array<number | null> = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-white text-black">
      {/* Header Controls */}
      <div className="shrink-0 xp-window-bar px-3 py-2 border-b border-gray-300 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            className="xp-classic-btn px-2.5 py-0.5 text-[11px] text-black"
          >
            ◀ {t.calPrev}
          </button>
          <button
            type="button"
            onClick={goToday}
            className="xp-classic-btn px-2.5 py-0.5 text-[11px] font-semibold text-black"
          >
            {t.calToday}
          </button>
          <button
            type="button"
            onClick={goNext}
            className="xp-classic-btn px-2.5 py-0.5 text-[11px] text-black"
          >
            {t.calNext} ▶
          </button>
        </div>

        <h2 className="text-[14px] font-bold capitalize text-[#0831D9]">
          {monthLabel}
        </h2>
      </div>

      {/* Weekday Row */}
      <div className="grid grid-cols-7 bg-[#e9effb] border-b border-gray-300 text-center text-[11px] font-bold text-[#0C327D] py-1">
        {t.calWeekdays.map((wd) => (
          <div key={wd}>{wd}</div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="flex-1 min-h-0 grid grid-cols-7 auto-rows-fr overflow-y-auto">
        {cells.map((day, idx) => {
          if (day === null) {
            return (
              <div
                key={`empty-${idx}`}
                className="border-r border-b border-gray-200 bg-gray-50/70"
              />
            );
          }

          const d = new Date(year, month, day);
          const dow = d.getDay();
          const isWeekend = dow === 0 || dow === 6;
          const isToday =
            year === today.getFullYear() &&
            month === today.getMonth() &&
            day === today.getDate();
          const showWork = !isWeekend && (day % 2 === 1 || isToday);
          const showSprint = !isWeekend && day % 5 === 0;

          return (
            <div
              key={day}
              className={`border-r border-b border-gray-200 p-1.5 min-h-[58px] flex flex-col gap-1 ${
                isToday
                  ? 'bg-[#fff9d6]'
                  : isWeekend
                    ? 'bg-[#f8fafc]'
                    : 'bg-white'
              }`}
            >
              <span
                className={`text-[11px] font-bold tabular-nums w-5 h-5 flex items-center justify-center rounded-full ${
                  isToday ? 'bg-[#0831D9] text-white' : 'text-gray-800'
                }`}
              >
                {day}
              </span>
              {showWork && (
                <div
                  title={`${t.calWorkEvent} — ${t.calWorkLocation}`}
                  className="px-1 py-0.5 rounded-[2px] bg-[#1e293b] text-white text-[9.5px] leading-tight truncate"
                >
                  {t.calWorkEvent}
                </div>
              )}
              {showSprint && (
                <div
                  title={`${t.calSprintEvent} — ${t.calSprintLocation}`}
                  className="px-1 py-0.5 rounded-[2px] bg-[#0831D9] text-white text-[9.5px] leading-tight truncate"
                >
                  {t.calSprintEvent}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
