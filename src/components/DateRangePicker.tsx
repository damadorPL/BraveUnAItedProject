import React, { useEffect, useRef, useState } from "react";
import {
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isWithinInterval,
  isBefore,
  format,
  parseISO,
} from "date-fns";
import { pl } from "date-fns/locale";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";

interface Props {
  dateFrom: string;
  dateTo: string;
  onChange: (from: string, to: string) => void;
  label?: string;
}

const WEEKDAY_LABELS = ["p", "w", "ś", "c", "p", "s", "n"];

function formatRangeDisplayLabel(from: Date | null, to: Date | null): string {
  if (!from) return "Wybierz zakres dat";
  const fromStr = format(from, "d MMM yyyy", { locale: pl });
  return to ? `${fromStr} – ${format(to, "d MMM yyyy", { locale: pl })}` : `${fromStr} – wybierz koniec`;
}

function computeRangeBounds(from: Date | null, to: Date | null, hoverDate: Date | null) {
  const previewTo = !to && from && hoverDate ? hoverDate : to;
  const swapped = Boolean(from && previewTo && isBefore(previewTo, from));
  return {
    rangeStart: swapped ? previewTo : from,
    rangeEnd: swapped ? from : previewTo,
  };
}

interface CalendarPopoverProps {
  viewMonth: Date;
  from: Date | null;
  to: Date | null;
  hoverDate: Date | null;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onHoverDate: (d: Date | null) => void;
  onSelectDay: (d: Date) => void;
}

const CalendarPopover: React.FC<CalendarPopoverProps> = ({
  viewMonth,
  from,
  to,
  hoverDate,
  onPrevMonth,
  onNextMonth,
  onHoverDate,
  onSelectDay,
}) => {
  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const days = eachDayOfInterval({
    start: startOfWeek(monthStart, { weekStartsOn: 1 }),
    end: endOfWeek(monthEnd, { weekStartsOn: 1 }),
  });
  const { rangeStart, rangeEnd } = computeRangeBounds(from, to, hoverDate);

  return (
    <div
      className="absolute z-20 mt-1.5 bg-white dark:bg-[#1E1C1A] border border-slate-300 dark:border-[#383431] rounded-2xl shadow-xl p-3 w-72"
      onMouseLeave={() => onHoverDate(null)}
    >
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={onPrevMonth}
          className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#2C2927] text-slate-600 dark:text-slate-300 cursor-pointer"
          aria-label="Poprzedni miesiąc"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="font-bold text-slate-900 dark:text-white capitalize">
          {format(viewMonth, "LLLL yyyy", { locale: pl })}
        </span>
        <button
          type="button"
          onClick={onNextMonth}
          className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#2C2927] text-slate-600 dark:text-slate-300 cursor-pointer"
          aria-label="Następny miesiąc"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7">
        {WEEKDAY_LABELS.map((d, i) => (
          <span key={i} className="text-[10px] font-bold text-slate-600 dark:text-slate-400 text-center pb-1">
            {d}
          </span>
        ))}

        {days.map((day) => {
          const inMonth = isSameMonth(day, viewMonth);
          const isStart = Boolean(from && isSameDay(day, from));
          const isEnd = Boolean(to && isSameDay(day, to));
          const inBand =
            inMonth &&
            rangeStart &&
            rangeEnd &&
            !isSameDay(rangeStart, rangeEnd) &&
            isWithinInterval(day, { start: rangeStart, end: rangeEnd });

          return (
            <div
              key={day.toISOString()}
              className={`h-7 flex items-center justify-center ${
                inBand && !isStart ? "bg-amber-100 dark:bg-amber-950/60" : ""
              } ${inBand && isSameDay(day, rangeStart!) ? "rounded-l-full" : ""} ${
                inBand && isSameDay(day, rangeEnd!) ? "rounded-r-full" : ""
              }`}
            >
              <button
                type="button"
                disabled={!inMonth}
                onMouseEnter={() => onHoverDate(day)}
                onClick={() => onSelectDay(day)}
                className={`h-7 w-7 text-[11px] rounded-full flex items-center justify-center transition-colors ${
                  !inMonth
                    ? "text-transparent pointer-events-none"
                    : isStart || isEnd
                    ? "bg-[#2D2A28] dark:bg-[#FFB200] text-[#FFB200] dark:text-[#2D2A28] font-bold shadow-xs"
                    : "text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#34302E] cursor-pointer font-medium"
                }`}
              >
                {format(day, "d")}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const DateRangePicker: React.FC<Props> = ({ dateFrom, dateTo, onChange, label = "Zakres dat" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => (dateFrom ? parseISO(dateFrom) : new Date()));
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const from = dateFrom ? parseISO(dateFrom) : null;
  const to = dateTo ? parseISO(dateTo) : null;
  const toIso = (d: Date) => format(d, "yyyy-MM-dd");

  const handleDayClick = (day: Date) => {
    if (!from || to) {
      onChange(toIso(day), "");
      return;
    }
    if (isBefore(day, from)) {
      onChange(toIso(day), toIso(from));
    } else {
      onChange(toIso(from), toIso(day));
    }
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1">
        <CalendarDays className="w-3 h-3 text-slate-500 dark:text-slate-400" />
        {label}
      </label>

      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="inline-flex items-center justify-between gap-3 bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#FFB200] focus:outline-none cursor-pointer hover:bg-slate-100 dark:hover:bg-[#201D1B] transition-colors"
      >
        <span className={`truncate text-left ${!from ? "text-slate-500 dark:text-slate-400" : "font-medium"}`}>
          {formatRangeDisplayLabel(from, to)}
        </span>
        {(from || to) && (
          <span
            role="button"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              onChange("", "");
            }}
            aria-label="Wyczyść zakres dat"
            className="text-slate-500 dark:text-slate-400 hover:text-rose-600 ml-2 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {isOpen && (
        <CalendarPopover
          viewMonth={viewMonth}
          from={from}
          to={to}
          hoverDate={hoverDate}
          onPrevMonth={() => setViewMonth((m) => subMonths(m, 1))}
          onNextMonth={() => setViewMonth((m) => addMonths(m, 1))}
          onHoverDate={setHoverDate}
          onSelectDay={handleDayClick}
        />
      )}
    </div>
  );
};
