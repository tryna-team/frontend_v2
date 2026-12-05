import { View, StyleSheet } from 'react-native';

// # 상수 영역
const DEFAULT_INSET = 8;

// # 타입 영역
type SeparatorProps = {
  /** 좌우 여백. 없으면 8 (Option 구분선). Figma 프로필 리스트 카드의 구분선은 16 */
  inset?: number;
};

// # Main component
export default function Separator({ inset = DEFAULT_INSET }: SeparatorProps) {
  return (
    <View style={[styles.container, { paddingHorizontal: inset }]}>
      <View style={styles.line} />
    </View>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    justifyContent: 'center',
    alignItems: 'center',
  },
  line: {
    width: '100%',
    height: 1,
    // TODO: TDS Semantic/Divider/Default 토큰 적용
    backgroundColor: 'rgba(28, 22, 48, 0.05)',
  },
});
