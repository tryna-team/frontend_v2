import { useQuery } from '@tanstack/react-query';

import {
  getCalendarMain,
  getDateEvents,
} from '@/apis/calendar';

import type { CalendarMainRequest } from '@/apis/calendarType';
import { queryKeys } from '@/apis/queryKeys';

// # 월간 캘린더 조회 (B101)
export function useCalendarMain(request: CalendarMainRequest) {
  const { year, month, selectedDate } = request;

  return useQuery({
    queryKey: queryKeys.calendars.main(
      year,
      month,
      selectedDate,
    ),
    queryFn: () => getCalendarMain(request),
    enabled:
      Number.isInteger(year) &&
      Number.isInteger(month) &&
      month >= 1 &&
      month <= 12 &&
      /^\d{4}-\d{2}-\d{2}$/.test(selectedDate),
  });
}

// # 날짜별 일정 조회 (B103)
export function useDateEvents(date: string | null) {
  return useQuery({
    queryKey: queryKeys.calendars.dateEvents(date ?? ''),
    queryFn: () => getDateEvents(date!),
    enabled:
      date !== null &&
      /^\d{4}-\d{2}-\d{2}$/.test(date),
  });
}