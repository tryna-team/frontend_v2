import { StyleSheet, View } from 'react-native';

import { palette } from '@/theme/colors';
import { radius } from '@/theme/radius';

// # 상수 영역
const ROW_HEIGHT = 50;
const HORIZONTAL_PADDING = 16;
const CONTENT_GAP = 16;

const CIRCLE_SIZE = 22;
const TEXT_HEIGHT = 22;
const TRAILING_WIDTH = 92;
const TRAILING_HEIGHT = 32;

// # Main component
export default function TodoSkeleton() {
  return (
    <View
      style={styles.container}
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      {/* Leading */}
      <View style={styles.leading} />

      {/* Middle */}
      <View style={styles.middle}>
        <View style={styles.text} />
      </View>

      {/* Trailing */}
      <View style={styles.trailing} />
    </View>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    width: '100%',
    minHeight: ROW_HEIGHT,

    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: HORIZONTAL_PADDING,
    gap: CONTENT_GAP,
  },

  leading: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,

    borderRadius: radius.full,
    backgroundColor: palette.grey[100],
  },

  middle: {
    flex: 1,
    minWidth: 0,
  },

  text: {
    width: '68%',
    height: TEXT_HEIGHT,

    borderRadius: 8,
    backgroundColor: palette.grey[100],
  },

  trailing: {
    width: TRAILING_WIDTH,
    height: TRAILING_HEIGHT,

    borderRadius: radius.full,
    backgroundColor: palette.grey[100],
  },
});