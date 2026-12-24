import type { CalendarEventDaySummary, CalendarEventDetail } from '@/apis/types';

// # 함수 영역
// ## 숨긴 라벨의 일정인지. 라벨이 없는 일정은 숨기지 않는다
function isHiddenLabelEvent(event: CalendarEventDetail, hiddenLabelIds: ReadonlySet<number>) {
  return event.labelId !== null && hiddenLabelIds.has(event.labelId);
}

// ## 숨긴 라벨의 일정을 뺀 날짜별 일정 요약
// 라벨 시트에서 숨긴 라벨(isVisible false)의 일정도 서버(B101)가 그대로 주므로 화면에서 뺀다.
// 뺀 만큼 eventCount도 줄여서, +N과 날짜 칸의 "일정 N개"(접근성)가 보이는 일정만 센다.
// 숨긴 라벨이 없으면 받은 배열을 그대로 돌려준다
export function removeHiddenLabelEvents(
  eventDays: CalendarEventDaySummary[],
  hiddenLabelIds: ReadonlySet<number>,
): CalendarEventDaySummary[] {
  if (hiddenLabelIds.size === 0) return eventDays;

  return eventDays.map((eventDay) => {
    const previewEvents = eventDay.previewEvents.filter(
      (event) => !isHiddenLabelEvent(event, hiddenLabelIds),
    );
    const removedCount = eventDay.previewEvents.length - previewEvents.length;

    if (removedCount === 0) return eventDay;

    const eventCount = Math.max(0, eventDay.eventCount - removedCount);
    return { ...eventDay, previewEvents, eventCount, hasEvent: eventCount > 0 };
  });
}
