import type { EventDetailResponse } from '@/apis/eventType';
import type { EventActionItem } from '@/apis/actionItemType';

import { parseDateKey, toDateKey } from '@/utils/date';

import type {
  EventFormTodo,
  EventFormValues,
} from '../EventFormType';

// # 상수 영역
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

// # 타입 영역
type EventPeriod = Pick<
  EventFormValues,
  | 'startDate'
  | 'startTime'
  | 'endDate'
  | 'endTime'
  | 'isAllDay'
>;

// # 함수 영역

// ## 조회할 일정 회차 날짜 결정
export function getEventOccurrenceDate(
  event: EventDetailResponse,
  occurrenceDate: string | null,
): string | null {
  if (!event.startDate) {
    return null;
  }

  return event.isRecurring
    ? occurrenceDate ?? event.startDate
    : event.startDate;
}

// ## 시간 형식 변환
function toFormTime(time: string | null): string | null {
  return time ? time.slice(0, 5) : null;
}

// ## 반복 일정의 회차별 기간 계산
// TODO: 날짜 없는 일정(startDate·endDate null), 종료 시간 없는 일정(endTime null)의 표시·수정 정책 논의 필요
// 앱 UI로는 만들 수 없지만 (생성 시 날짜·시간 필수) 서버 생성 API(C104)는 받아서 자연어 파싱 등으로 들어올 수 있다
// 지금은 받은 null을 그대로 폼에 넣는다 (날짜는 '미정'으로 보이고 시간은 비어 있다)
function toEventPeriod(
  event: EventDetailResponse,
  occurrenceDate: string | null,
): EventPeriod {
  const startDate = getEventOccurrenceDate(
    event,
    occurrenceDate,
  );

  let endDate = event.endDate;

  // 반복 일정의 원본 기간을 유지하면서
  // 선택한 회차의 종료 날짜를 계산한다.
  if (
    event.isRecurring &&
    event.startDate &&
    event.endDate &&
    startDate &&
    startDate !== event.startDate
  ) {
    const durationDays =
      (
        Date.parse(event.endDate) -
        Date.parse(event.startDate)
      ) / MILLISECONDS_PER_DAY;

    const occurrenceEndDate = parseDateKey(startDate);

    occurrenceEndDate.setDate(
      occurrenceEndDate.getDate() + durationDays,
    );

    endDate = toDateKey(occurrenceEndDate);
  }

  return {
    startDate,
    startTime: event.isAllDay
      ? null
      : toFormTime(event.startTime),

    endDate,
    endTime: event.isAllDay
      ? null
      : toFormTime(event.endTime),

    isAllDay: event.isAllDay,
  };
}

// ## F103 응답 → 폼 Todo 데이터
function toEventFormTodo(
  item: EventActionItem,
): EventFormTodo {
  return {
    id: item.actionItemId,
    actionItemId: item.actionItemId,

    value: item.title,
    date: item.displayDate,
    displayTime: item.displayTime,
    occurrenceDate: item.occurrenceDate,
    status: item.actionItemStatus,
  };
}

// ## B104, F103 응답 → 공통 폼 데이터
export function toEventFormValues(
  event: EventDetailResponse,
  actionItems: EventActionItem[],
  occurrenceDate: string | null,
): EventFormValues {
  return {
    title: event.eventTitle,

    ...toEventPeriod(event, occurrenceDate),

    labelId: event.labelId,

    isRecurring: event.isRecurring,
    recurrenceType: event.recurrenceType,
    recurrenceInterval: event.recurrenceInterval,

    // TODO: 알림 조회 연동 후 실제 데이터로 변경
    notification: null,

    todos: actionItems.map(toEventFormTodo),

    location: event.location ?? '',

    // TODO: 백엔드 URL 필드 지원 후 연동
    url: '',

    memo: event.description ?? '',
  };
}