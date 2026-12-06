import { ScrollView, StyleSheet, Text, View } from 'react-native';

import LabelCard from './LabelCard';
import LabelListItem from './LabelListItem';
import type { LabelGroup } from './LabelType';
import { labelTextStyles } from './labelTextStyles';

// # 상수 영역
const GROUP_GAP = 36; // 묶음 사이 (Figma Info 사이)
const TITLE_GAP = 8; // 묶음 제목 ~ 카드

// # 타입 영역
type LabelListProps = {
  groups: LabelGroup[];
  onToggleVisible: (groupId: string, labelId: string) => void;
  onPressInfo: (groupId: string, labelId: string) => void;
};

// # Main component
// Figma Home/Calendar sheet의 ContentLayer: 계정별 묶음 목록
export default function LabelList({ groups, onToggleVisible, onPressInfo }: LabelListProps) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      {groups.map((group) => (
        <View key={group.id} style={styles.group}>
          <Text style={labelTextStyles.headline}>{group.title}</Text>

          <LabelCard>
            {group.labels.map((label) => (
              <LabelListItem
                key={label.id}
                label={label}
                onToggleVisible={() => onToggleVisible(group.id, label.id)}
                onPressInfo={() => onPressInfo(group.id, label.id)}
              />
            ))}
          </LabelCard>
        </View>
      ))}
    </ScrollView>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  // Figma ContentLayer: Toolbar 아래 28, 좌우 16
  content: {
    paddingTop: 28,
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: GROUP_GAP,
  },
  group: {
    gap: TITLE_GAP,
  },
});
