import type { CalendarEventDetail, CalendarEventDaySummary } from './types';

// # 날짜별 일정 조회 응답 (B103)
export type CalendarDateEventsResponse = {
  date: string;
  eventCount: number;
  emptyStateType: string | null;
  events: CalendarEventDetail[];
};

// # 월간 캘린더 조회 요청 (B101)
// year는 CALENDAR_MAIN_YEAR_RANGE 안, selectedDate는 그 달 안의 날짜여야 한다. 아니면 서버가 400을 준다
export type CalendarMainRequest = {
  year: number;
  month: number;
  selectedDate: string;
};

// 월간 캘린더 조회(B101)가 받는 연도. 서버 EventQueryService의 MIN_YEAR·MAX_YEAR와 같은 값이다
export const CALENDAR_MAIN_YEAR_RANGE = { min: 1970, max: 2100 } as const;

// # 월간 캘린더 조회 응답 (B101)
export type CalendarMainResponse = {
  year: number;
  month: number;
  today: string;
  selectedDate: string;
  hasEvents: boolean;
  hasExternalCalendarConnection: boolean;
  emptyStateType: string | null;
  monthlyEventDays: CalendarEventDaySummary[];
  selectedDateEvents: CalendarEventDetail[];
};
