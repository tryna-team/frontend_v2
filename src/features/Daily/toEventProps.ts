import type { EventActionItem } from '@/apis/actionItemType';
import type { CalendarEventDetail } from '@/apis/types';
import type { EventListItemData, EventMetaProps } from '@/components/Event/EventType';

import { formatMonthDay } from './dailyDate';

// # 함수 영역

// ## 'HH:mm:ss' → 'HH:mm'
function toDisplayTime(time: string): string {
  return time.slice(0, 5);
}

// ## 일정 → Event _Meta
export function toEventMeta(event: CalendarEventDetail): EventMetaProps {
  if (event.isAllDay || event.startTime == null) return { state: 'allday' };

  if (event.endTime == null) {
    return { state: 'startTime', startTime: toDisplayTime(event.startTime) };
  }

  return {
    state: 'startToEnd',
    startTime: toDisplayTime(event.startTime),
    endTime: toDisplayTime(event.endTime),
  };
}

// ## 준비/실행 항목 → Event _List
// 보고 있는 날짜와 표시 날짜가 다를 때만 날짜를 붙인다 (Figma: 완료된 항목 "9월 1일")
export function toEventListItems(
  items: EventActionItem[],
  date: string,
  onToggle: (item: EventActionItem) => void,
): EventListItemData[] {
  return items.map((item) => ({
    id: String(item.actionItemId),
    label: item.title,
    selection: item.actionItemStatus === 'COMPLETED',
    date:
      item.displayDate && item.displayDate !== date ? formatMonthDay(item.displayDate) : undefined,
    // displayTime은 'YYYY-MM-DDTHH:mm:ss'
    time: item.displayTime ? toDisplayTime(item.displayTime.slice(11)) : undefined,
    onPress: () => onToggle(item),
  }));
}
