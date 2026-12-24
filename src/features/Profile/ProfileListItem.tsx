import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import ListItemLayout from '@/components/List/ListItemLayout';
import { labelTextStyles } from '@/features/Label/labelTextStyles';
import { palette } from '@/theme/colors';
import { tempDesignValues } from '@/theme/tempDesignValues';

// # 상수 영역
const LIST_ITEM = tempDesignValues.profileListItem;

// # 타입 영역
type ProfileListItemProps = {
  /** 왼쪽 아이콘(24) */
  leading: ReactNode;
  title: string;
  onPress?: () => void;
};

// # Main component
// Figma List(Status=Default·Pressed) > _List(Leading=True, Trailing=True)
// 행 전체가 하나의 버튼이고, 오른쪽 ›는 버튼이 아니라 표시용 아이콘이다
export default function ProfileListItem({ leading, title, onPress }: ProfileListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <ListItemLayout
        leading={leading}
        middle={<Text style={labelTextStyles.subheadline}>{title}</Text>}
        showChevron
        gap={LIST_ITEM.leadingGap}
      />
    </Pressable>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    paddingHorizontal: LIST_ITEM.paddingHorizontal,
    paddingVertical: LIST_ITEM.paddingVertical,
  },

  // Figma List(Status=Pressed): Grey Opacity 100. 카드가 모서리를 잘라서 둥근 끝에 맞춰진다
  pressed: {
    backgroundColor: palette.greyOpacity[100],
  },
});
