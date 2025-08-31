import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, subDays, subWeeks, subMonths, subYears, format, differenceInMinutes, isAfter, isBefore } from 'date-fns';
import type { TimeWindow, AnalyticsPeriod } from '@/types/task';

export function getTimeWindow(period: AnalyticsPeriod, date: Date = new Date(), weekStartsOn: 0 | 1 = 1): TimeWindow {
  let start: Date;
  let end: Date;
  let label: string;

  switch (period) {
    case 'day':
      start = startOfDay(date);
      end = endOfDay(date);
      label = format(date, 'MMMM d, yyyy');
      break;
    case 'week':
      start = startOfWeek(date, { weekStartsOn });
      end = endOfWeek(date, { weekStartsOn });
      label = `Week of ${format(start, 'MMM d')}`;
      break;
    case 'month':
      start = startOfMonth(date);
      end = endOfMonth(date);
      label = format(date, 'MMMM yyyy');
      break;
    case 'year':
      start = startOfYear(date);
      end = endOfYear(date);
      label = format(date, 'yyyy');
      break;
  }

  return {
    start: start.toISOString(),
    end: end.toISOString(),
    label
  };
}

export function getPreviousTimeWindow(period: AnalyticsPeriod, date: Date = new Date(), weekStartsOn: 0 | 1 = 1): TimeWindow {
  let previousDate: Date;

  switch (period) {
    case 'day':
      previousDate = subDays(date, 1);
      break;
    case 'week':
      previousDate = subWeeks(date, 1);
      break;
    case 'month':
      previousDate = subMonths(date, 1);
      break;
    case 'year':
      previousDate = subYears(date, 1);
      break;
  }

  return getTimeWindow(period, previousDate, weekStartsOn);
}

export function isDateInWindow(dateStr: string, window: TimeWindow): boolean {
  const date = new Date(dateStr);
  const start = new Date(window.start);
  const end = new Date(window.end);
  
  return !isBefore(date, start) && !isAfter(date, end);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${Math.round(minutes)}m`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.round(minutes % 60);
  
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h ${remainingMinutes}m`;
}

export function getTimeSinceCreated(createdAt: string): number {
  return differenceInMinutes(new Date(), new Date(createdAt));
}

export function getCompletionTime(createdAt: string, completedAt?: string): number | null {
  if (!completedAt) return null;
  return differenceInMinutes(new Date(completedAt), new Date(createdAt));
}