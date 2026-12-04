import { useQuery, useQueries } from '@tanstack/react-query';

import {
  getCalendarMain,
  getDateEvents,
} from '@/apis/calendar';

import type { CalendarMainRequest } from '@/apis/calendarType';
import type { CalendarEventDaySummary } from '@/apis/types';
import { queryKeys } from '@/apis/queryKeys';

// # 상수 영역
const MONTH_OFFSETS = [-1, 0, 1];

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

// # 월간 캘린더 병렬 조회 (B101)
export function useMonthlyCalendarEvents(
  year: number,
  month: number,
  selectedDate: string,
) {
  const requests = MONTH_OFFSETS.map((offset) => {
    const date = new Date(year, month - 1 + offset, 1);

    const targetYear = date.getFullYear();
    const targetMonth = date.getMonth() + 1;
    const monthKey = `${targetYear}-${String(targetMonth).padStart(2, '0')}`;

    return {
      year: targetYear,
      month: targetMonth,
      selectedDate: selectedDate.startsWith(`${monthKey}-`)
        ? selectedDate
        : `${monthKey}-01`,
    };
  });

  const queries = useQueries({
    queries: requests.map((request) => ({
      queryKey: queryKeys.calendars.main(
        request.year,
        request.month,
        request.selectedDate,
      ),
      queryFn: () => getCalendarMain(request),
      enabled:
        Number.isInteger(year) &&
        Number.isInteger(month) &&
        month >= 1 &&
        month <= 12 &&
        /^\d{4}-\d{2}-\d{2}$/.test(request.selectedDate),
    })),
  });

  const eventDaysByMonth: Partial<
    Record<string, CalendarEventDaySummary[]>
  > = {};

  queries.forEach((query, index) => {
    if (!query.data) return;

    const { year, month } = requests[index];
    const monthKey = `${year}-${String(month).padStart(2, '0')}`;

    eventDaysByMonth[monthKey] = query.data.monthlyEventDays;
  });

  return {
    eventDaysByMonth,
    isPending: queries.some((query) => query.isPending),
    isFetching: queries.some((query) => query.isFetching),
    isError: queries.some((query) => query.isError),
    error: queries.find((query) => query.isError)?.error ?? null,
  };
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