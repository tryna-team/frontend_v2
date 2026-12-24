import { memo } from 'react';
import { View } from 'react-native';

import WeekBody from './WeekBody';
import { groupEventDaysByDate } from '../utils/eventLayout';
import { removeHiddenLabelEvents } from '../utils/eventVisibility';
import { getMonthWeeks } from '../utils/monthGrid';
import type { CalendarBodyProps } from '../CalendarType';

// # Main component
// Figma Calender Body. 한 달의 Week Body를 간격 없이 쌓는다 (달 사이 간격은 월 목록에서 둔다)
function CalendarBody({
  year,
  month,
  viewMode,
  monthlyEventDays,
  labels,
  today,
  selectedDate,
  onSelectDate,
}: CalendarBodyProps) {
  // React Compiler가 year, month, monthlyEventDays, labels가 바뀔 때만 다시 계산한다
  const weeks = getMonthWeeks(year, month);
  // 숨긴 라벨의 일정은 달마다 여기서 뺀다. 화면에서 한꺼번에 빼면 라벨을 바꾸지 않아도 매번 새 배열이 되어 모든 달을 다시 그린다
  const visibleEventDays =
    monthlyEventDays && labels
      ? removeHiddenLabelEvents(monthlyEventDays, labels.hiddenLabelIds)
      : monthlyEventDays;
  const eventDaysByDate = visibleEventDays ? groupEventDaysByDate(visibleEventDays) : undefined;

  return (
    <View>
      {weeks.map((week) => (
        <WeekBody
          key={week.weekIndex}
          week={week}
          viewMode={viewMode}
          today={today}
          selectedDate={selectedDate}
          eventDaysByDate={eventDaysByDate}
          colorByLabelId={labels?.colorByLabelId}
          onSelectDate={onSelectDate}
        />
      ))}
    </View>
  );
}

// 월 목록의 항목으로 쓰므로, 다른 달의 선택 날짜가 바뀔 때 다시 그리지 않도록 감싼다
export default memo(CalendarBody);
