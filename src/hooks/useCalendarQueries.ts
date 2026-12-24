import {
  useQuery,
  useQueries,
  useQueryClient,
} from '@tanstack/react-query';

import {
  getCalendarMain,
  getDateEvents,
} from '@/apis/calendar';

import { CALENDAR_MAIN_YEAR_RANGE } from '@/apis/calendarType';
import type {
  CalendarMainRequest,
  CalendarMainResponse,
} from '@/apis/calendarType';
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
  const queryClient = useQueryClient();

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
  }).filter(
    // 서버가 받지 않는 연도의 달은 요청하지 않는다.
    // 월 목록의 첫 달(1970-01)·마지막 달(2100-12)을 볼 때 그 바깥 달이라, 요청하면 400이고 조회 오류 안내가 뜬다
    (request) =>
      request.year >= CALENDAR_MAIN_YEAR_RANGE.min &&
      request.year <= CALENDAR_MAIN_YEAR_RANGE.max,
  );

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
    const { year, month } = requests[index];
    const monthKey = `${year}-${String(month).padStart(2, '0')}`;

    if (query.data) {
      eventDaysByMonth[monthKey] = query.data.monthlyEventDays;
      return;
    }

    // 선택 날짜 변경으로 새 Query가 조회되는 동안
    // 동일한 월의 마지막 조회 데이터를 유지한다.
    const cachedQueries =
      queryClient.getQueriesData<CalendarMainResponse>({
        queryKey: queryKeys.calendars
          .main(year, month, '')
          .slice(0, -1),
      });

    let latestData: CalendarMainResponse | undefined;
    let latestUpdatedAt = -1;

    cachedQueries.forEach(([queryKey, data]) => {
      if (!data) return;

      const updatedAt =
        queryClient.getQueryState(queryKey)?.dataUpdatedAt ?? 0;

      if (updatedAt > latestUpdatedAt) {
        latestData = data;
        latestUpdatedAt = updatedAt;
      }
    });

    if (latestData) {
      eventDaysByMonth[monthKey] = latestData.monthlyEventDays;
    }
  });

  // # 조회에 실패한 Query 재요청
  const refetch = async () => {
    await Promise.all(
      queries
        .filter((query) => query.isError)
        .map((query) => query.refetch()),
    );
  };

  return {
    eventDaysByMonth,
    isPending: queries.some((query) => query.isPending),
    isFetching: queries.some((query) => query.isFetching),
    isError: queries.some((query) => query.isError),
    error: queries.find((query) => query.isError)?.error ?? null,
    refetch,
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