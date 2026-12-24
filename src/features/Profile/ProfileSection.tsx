import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import LabelCard from '@/features/Label/LabelCard';
import { labelTextStyles } from '@/features/Label/labelTextStyles';
import { palette } from '@/theme/colors';
import { tempDesignValues } from '@/theme/tempDesignValues';

// # 타입 영역
type ProfileSectionProps = {
  title: string;
  /** 카드 안의 행들. 행 사이 구분선은 부르는 쪽에서 넣는다 */
  children: ReactNode;
};

// # Main component
// Figma Support·Donate·Info 프레임: 제목 + List1(흰 카드)
export default function ProfileSection({ title, children }: ProfileSectionProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <LabelCard>{children}</LabelCard>
    </View>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    gap: tempDesignValues.profileSection.titleGap,
  },

  // TODO: 디자이너 확인. Figma 섹션 제목 색이 시맨틱 토큰이 아닌 검정(#000)이다 (다른 글자는 text/default #1c1630)
  title: {
    ...labelTextStyles.headline,
    color: palette.black,
  },
});
