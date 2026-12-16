import { Pressable, StyleSheet, View } from 'react-native';

import CalendarDay from '@/features/Calendar/common/CalendarDay';
import { colors } from '@/theme/colors';
import { tempDesignValues } from '@/theme/tempDesignValues';
import { parseDateKey } from '@/utils/date';

import { getWeekDateKeys } from './dailyDate';

// # 타입 영역
type WeekStripProps = {
  selectedDate: string; // 'YYYY-MM-DD'
  today: string; // 'YYYY-MM-DD'
  onSelectDate: (date: string) => void;
};

// # Main component
// Figma Calender Header (Weekly). 선택 날짜가 속한 주의 요일 + 날짜 숫자. 날짜를 누르면 그 날로 바꾼다
// TODO: 좌우로 넘겨 이전·다음 주 보기
export default function WeekStrip({ selectedDate, today, onSelectDate }: WeekStripProps) {
  return (
    <View style={styles.container}>
      {getWeekDateKeys(selectedDate).map((dateKey, dayOfWeek) => (
        <Pressable
          key={dateKey}
          style={styles.column}
          onPress={() => onSelectDate(dateKey)}
          accessibilityRole="button"
          accessibilityState={{ selected: dateKey === selectedDate }}
        >
          <CalendarDay labelStyle="weekOnly" dayOfWeek={dayOfWeek} />
          <View style={styles.num}>
            <CalendarDay
              day={parseDateKey(dateKey).getDate()}
              dayOfWeek={dayOfWeek}
              isToday={dateKey === today}
              isSelected={dateKey === selectedDate}
            />
          </View>
        </Pressable>
      ))}
    </View>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.divider.default,
  },
  column: {
    flex: 1,
    alignItems: 'center',
  },
  num: {
    paddingVertical: tempDesignValues.weekStrip.numPaddingVertical,
  },
});
