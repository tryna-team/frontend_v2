import { StyleSheet, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import Button44 from '@/components/Button/Button44/Button44';
import { labelTextStyles } from './labelTextStyles';

// # 타입 영역
type ToolbarButton = {
  icon: LucideIcon;
  onPress: () => void;
  accessibilityLabel: string;
};

type LabelSheetToolbarProps = {
  title: string;
  leading: ToolbarButton;
  trailing?: ToolbarButton;
};

// # Main component
// Figma Toolbars - Top (시트용): 양쪽 유리 버튼 + 가운데 제목
// 공용 Toolbar는 테두리 없는 버튼만 있어서, 시트 Toolbar는 Button44(bordered)로 따로 그린다
export default function LabelSheetToolbar({ title, leading, trailing }: LabelSheetToolbarProps) {
  return (
    <View style={styles.container}>
      {/* 제목은 버튼 너비와 관계없이 화면 가운데에 둔다 */}
      <View pointerEvents="none" style={styles.titleContainer}>
        <Text
          style={labelTextStyles.headlineEmphasized}
          numberOfLines={1}
          accessibilityRole="header"
        >
          {title}
        </Text>
      </View>

      <Button44 appearance="bordered" shadow {...leading} />
      {trailing && <Button44 appearance="bordered" shadow {...trailing} />}
    </View>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  titleContainer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
