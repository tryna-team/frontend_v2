import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Info } from 'lucide-react-native';

import CircleIcon from '@/components/Icon/Circle';
import CircleCheckIcon from '@/components/Icon/CircleCheck';
import ListItemLayout from '@/components/List/ListItemLayout';
import { palette } from '@/theme/colors';
import type { Label } from './LabelType';
import { labelTextStyles } from './labelTextStyles';

// # 상수 영역
const ICON_SIZE = 24;
// 24 아이콘의 터치 영역을 44로 넓힌다
const ICON_HIT_SLOP = 10;

// # 타입 영역
type LabelListItemProps = {
  label: Label;
  onToggleVisible: () => void;
  onPressInfo: () => void;
};

// # Main component
// Figma List-Calendar: 색 원(보이기 선택) · 이름 · 정보 버튼
export default function LabelListItem({ label, onToggleVisible, onPressInfo }: LabelListItemProps) {
  return (
    <ListItemLayout
      gap={16}
      style={styles.container}
      leading={
        // Figma _Leading-Selector: 선택하면 색을 채운 원 + 체크
        <Pressable
          onPress={onToggleVisible}
          hitSlop={ICON_HIT_SLOP}
          accessibilityRole="checkbox"
          accessibilityLabel={`${label.name} 캘린더 보기`}
          accessibilityState={{ checked: label.isVisible }}
        >
          {label.isVisible ? (
            <CircleCheckIcon size={ICON_SIZE} color={label.color} />
          ) : (
            <CircleIcon size={ICON_SIZE} color={label.color} />
          )}
        </Pressable>
      }
      middle={
        // Figma _Title and Trailing
        <View style={styles.middle}>
          <Text style={[labelTextStyles.subheadline, styles.name]} numberOfLines={1}>
            {label.name}
          </Text>

          <Pressable
            onPress={onPressInfo}
            hitSlop={ICON_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={`${label.name} 캘린더 편집`}
          >
            {/* Figma Icon/info: 선 굵기 1.8 */}
            <Info size={ICON_SIZE} color={palette.grey[300]} strokeWidth={1.8} />
          </Pressable>
        </View>
      }
    />
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  middle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 12,
  },
  name: {
    flexShrink: 1,
  },
});
