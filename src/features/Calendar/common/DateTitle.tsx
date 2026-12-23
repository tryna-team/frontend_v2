import { StyleSheet, Text, View } from 'react-native';

import { colors, palette } from '@/theme/colors';
import { tempDesignValues } from '@/theme/tempDesignValues';
import { typography } from '@/theme/typography';
import type { DateTitleProps } from '../CalendarType';

// # Main component
// Figma _Title. Small은 Day Block의 1일 칸과 연간 캘린더의 월 제목, Large는 Calender Header의 월 제목과
// 연간 캘린더의 연도 제목이다. Date=Year는 글자만 다르고 모양이 같아 title로 구분한다
// Date=Week(Size=Small)는 검색 결과의 날짜 헤더다
export default function DateTitle({
  title,
  size = 'small',
  date = 'month',
  isToday = false,
  isDisable = false,
}: DateTitleProps) {
  const isLarge = size === 'large' && date !== 'week';

  const textStyle =
    date === 'week' ? styles.weekText : isLarge ? styles.largeText : styles.smallText;
  const color = isToday
    ? palette.apricot[400]
    : isDisable
      ? colors.text.additional
      : colors.text.default;

  return (
    <View style={isLarge ? styles.largeContainer : styles.smallContainer}>
      <Text style={[textStyle, { color }]}>{title}</Text>
    </View>
  );
}

// # 스타일 영역
// 글자 행간이 틀 높이보다 커서 위아래로 넘치지만, Figma도 높이를 고정하고 글자를 가운데에 겹쳐 그린다
const styles = StyleSheet.create({
  smallContainer: {
    height: tempDesignValues.dateTitle.smallHeight,
    justifyContent: 'center',
  },
  largeContainer: {
    height: tempDesignValues.dateTitle.largeHeight,
    justifyContent: 'center',
  },
  // Figma TDS/Title/Title3 Emphasized (20/22, 600)
  smallText: {
    ...typography.default.titleStrong.large,
  },
  // Figma TDS/Display/Display Emphasized (36/43, 600)
  largeText: {
    ...typography.default.display,
  },
  // Figma TDS/Label/Label1 (17/20, 500)
  weekText: {
    ...typography.default.body.large,
  },
});
