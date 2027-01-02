
import { useImperativeHandle, type ReactNode, type Ref } from 'react';
import {
  View,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';

import Button44 from '@/components/Button/Button44/Button44';

// # 상수 영역
const SHEET_TOP_OFFSET = 62;

const CLOSE_THRESHOLD = 120;
const CLOSE_VELOCITY = 900;
const ANIMATION_DURATION = 220;

// # 타입 영역
// 시트 밖에서 쓰는 동작. ref로 받는다
export type SheetHandle = {
  // 내려가는 애니메이션이 끝난 뒤 onClose를 부른다. 저장 후 닫기, 직접 만든 Toolbar의 닫기 버튼에 쓴다
  // onClose를 바로 부르면 시트가 애니메이션 없이 사라진다
  // onBeforeClose 확인을 거치지 않고 바로 닫는다
  close: () => void;
};

type SheetProps = {
  children?: ReactNode;
  onClose?: () => void;
  // 바깥 탭·닫기 버튼·Android 뒤로가기·아래로 끌기로 닫을 때 먼저 부른다
  // 닫으려면 받은 close를 부른다 (예: 저장하지 않은 내용이 있으면 확인 창을 띄운 뒤 close)
  // 없으면 바로 닫는다
  onBeforeClose?: (close: () => void) => void;
  showCloseButton?: boolean;
  // 시트 위쪽 Toolbar. 넘기면 Grabber와 닫기 버튼 대신 이 Toolbar를 그린다 (Figma Sheet의 Top)
  toolbar?: ReactNode;
  ref?: Ref<SheetHandle>;
};

// # Grabber component
function Grabber() {
  // TODO: Dark 모드용 Grabber가 별도로 존재하지만, 현재는 Light 모드만 지원
  return (
    <View style={styles.grabberContainer}>
      <View style={styles.grabber} />
    </View>
  );
}

// # Main component
export default function Sheet({
  children,
  onClose,
  onBeforeClose,
  showCloseButton = true,
  toolbar,
  ref,
}: SheetProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const sheetHeight = Math.max(0, height - SHEET_TOP_OFFSET);

  const translateY = useSharedValue(0);
  const isClosing = useSharedValue(false);

  // 드래그 제스처는 UI 스레드에서 돌아서 함수 대신 있는지만 넘긴다
  const hasBeforeClose = onBeforeClose !== undefined;

  // # 닫기 애니메이션
  const closeSheet = () => {
    if (!onClose || isClosing.get()) {
      return;
    }

    isClosing.set(true);

    translateY.set(
      withTiming(
        sheetHeight,
        { duration: ANIMATION_DURATION },
        (finished) => {
          if (finished) {
            runOnJS(onClose)();
          }
        },
      ),
    );
  };

  // # 닫기 요청 (바깥 탭, 닫기 버튼, Android 뒤로가기, 아래로 끌기)
  // onBeforeClose가 있으면 닫을지 그쪽에서 정한다
  const requestClose = () => {
    if (!onClose || isClosing.get()) {
      return;
    }

    if (!onBeforeClose) {
      closeSheet();
      return;
    }

    let isClosed = false;

    onBeforeClose(() => {
      isClosed = true;
      closeSheet();
    });

    // 바로 닫지 않으면 (확인 창을 띄우면) 끌어 내리던 시트를 제자리로 돌린다
    if (!isClosed) {
      translateY.set(
        withTiming(0, {
          duration: ANIMATION_DURATION,
        }),
      );
    }
  };

  useImperativeHandle(ref, () => ({
    close: closeSheet,
  }));

  // # 드래그 제스처
  const panGesture = Gesture.Pan()
    .activeOffsetY(10)
    .failOffsetX([-20, 20])
    .onUpdate((event) => {
      if (isClosing.get()) {
        return;
      }

      translateY.set(Math.max(0, event.translationY));
    })
    .onEnd((event, success) => {
      if (isClosing.get()) {
        return;
      }

      const shouldClose =
        success &&
        (event.translationY > CLOSE_THRESHOLD ||
          event.velocityY > CLOSE_VELOCITY);

      // 닫기 전 확인이 있으면 JS 쪽에서 닫을지 정한다
      if (shouldClose && onClose && hasBeforeClose) {
        runOnJS(requestClose)();
        return;
      }

      if (shouldClose && onClose) {
        isClosing.set(true);

        translateY.set(
          withTiming(
            sheetHeight,
            { duration: ANIMATION_DURATION },
            (finished) => {
              if (finished) {
                runOnJS(onClose)();
              }
            },
          ),
        );

        return;
      }

      translateY.set(
        withTiming(0, {
          duration: ANIMATION_DURATION,
        }),
      );
    });

  // # 애니메이션 스타일
  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: translateY.get(),
      },
    ],
  }));

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={requestClose}
    >
      <GestureHandlerRootView style={styles.container}>
        {/* Overlay */}
        <Pressable
          style={styles.overlay}
          onPress={requestClose}
          disabled={!onClose}
          accessibilityRole="button"
          accessibilityLabel="시트 바깥 영역을 눌러 닫기"
        />

        {/* TODO: Sheet 높이를 화면 높이 - 62px로 반응형 처리하는 방식은 임시 결정이므로 디자인 확인 필요 */}
        <Animated.View
          style={[
            styles.sheet,
            { height: sheetHeight },
            animatedSheetStyle,
          ]}
        >
          {/* Header 드래그 영역 */}
          <GestureDetector gesture={panGesture}>
            {toolbar ? (
              <View style={styles.toolbarHeader}>{toolbar}</View>
            ) : (
              <View style={styles.header}>
                <Grabber />

                {showCloseButton && onClose && (
                  <View style={styles.closeButton}>
                    <Button44
                      appearance="bordered"
                      shadow
                      icon={X}
                      onPress={requestClose}
                      accessibilityLabel="시트 닫기"
                    />
                  </View>
                )}
              </View>
            )}
          </GestureDetector>

          {/* Content */}
          <View
            style={[
              styles.content,
              { paddingBottom: insets.bottom },
            ]}
          >
            {children}
          </View>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },

  overlay: {
    ...StyleSheet.absoluteFill,

    // TODO: theme/colors.ts에 색상 토큰 정의 후 교체
    backgroundColor: 'rgba(28, 22, 48, 0.30)',
  },

  sheet: {
    width: '100%',
    borderTopLeftRadius: 38,
    borderTopRightRadius: 38,
    overflow: 'hidden',

    // TODO: theme/colors.ts에 색상 토큰 정의 후 교체
    backgroundColor: '#FAFAFB',
  },

  header: {
    height: 58,
  },

  // Figma Sheet의 Top: 위 16, 아래 4 여백 안에 Toolbar(44)가 들어간다
  toolbarHeader: {
    paddingTop: 16,
    paddingBottom: 4,
  },

  grabberContainer: {
    paddingTop: 6,
    alignItems: 'center',
  },

  grabber: {
    width: 60,
    height: 4,
    borderRadius: 100,

    // TODO: theme/colors.ts에 색상 토큰 정의 후 교체
    backgroundColor: '#D8D7DC',

    // TODO: Figma의 mix-blend-mode: plus-darker 적용 여부 검토
  },

  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
  },

  content: {
    flex: 1,
    flexDirection: 'column',
  },
});
