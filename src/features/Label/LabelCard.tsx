import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';

// # 타입 영역
type LabelCardProps = {
  children: ReactNode;
};

// # Main component
// Figma List1·Colors: 흰 배경 + 둥근 모서리 + 옅은 그림자 카드
export default function LabelCard({ children }: LabelCardProps) {
  return <View style={styles.container}>{children}</View>;
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: radius.medium,
    backgroundColor: colors.background.white,
    // TODO: 그림자 토큰이 정해지면 교체 (Figma 0 0 20 rgba(0,0,0,0.04))
    boxShadow: '0px 0px 20px 0px rgba(0, 0, 0, 0.04)',
  },
});
