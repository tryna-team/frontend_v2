import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

import DateTitle from '../common/DateTitle';
import type { SearchedBodyProps } from './searchType';

// # Main component
// Figma Searched Body: 검색 결과의 날짜 헤더 (_Title Date=Week, Is Disable + 구분선)
export default function SearchedBody({ title }: SearchedBodyProps) {
  return (
    <View style={styles.container}>
      <DateTitle title={title} date="week" isDisable />
      <View style={styles.separator} />
    </View>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    gap: spacing.gap.medium,
  },
  // Figma Separator: 1px, semantic/divider/default. 좌우 여백 없이 꽉 채운다
  separator: {
    height: 1,
    backgroundColor: colors.divider.default,
  },
});
