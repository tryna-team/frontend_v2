import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Platform,
  View,
  type KeyboardEvent,
} from 'react-native';

// # 상수 영역
const KEYBOARD_GAP = 12;

// # Main hook
export default function useKeyboardAwareFooter() {
  const footerRef = useRef<React.ElementRef<typeof View>>(null);

  const [keyboardTop, setKeyboardTop] = useState<number | null>(
    null,
  );

  const [footerOffset, setFooterOffset] = useState(0);

  const keyboardTopRef = useRef<number | null>(null);
  const measurementIdRef = useRef(0);

  // # 키보드 위치 갱신
  useEffect(() => {
    const handleKeyboardShow = (event: KeyboardEvent) => {
      measurementIdRef.current += 1;

      keyboardTopRef.current = event.endCoordinates.screenY;
      setKeyboardTop(event.endCoordinates.screenY);
    };

    const handleKeyboardHide = () => {
      measurementIdRef.current += 1;

      keyboardTopRef.current = null;
      setKeyboardTop(null);
      setFooterOffset(0);
    };

    const showEvent =
      Platform.OS === 'ios'
        ? 'keyboardWillChangeFrame'
        : 'keyboardDidShow';

    const hideEvent =
      Platform.OS === 'ios'
        ? 'keyboardWillHide'
        : 'keyboardDidHide';

    const showSubscription = Keyboard.addListener(
      showEvent,
      handleKeyboardShow,
    );

    const hideSubscription = Keyboard.addListener(
      hideEvent,
      handleKeyboardHide,
    );

    return () => {
      measurementIdRef.current += 1;
      keyboardTopRef.current = null;

      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  // # CTA 실제 위치 측정
  const updateFooterPosition = useCallback(() => {
    if (keyboardTop === null) {
      setFooterOffset(0);
      return;
    }

    const measurementId = ++measurementIdRef.current;

    footerRef.current?.measureInWindow(
      (_x, y, _width, height) => {
        // 키보드 종료 또는 이전 측정 요청의 결과는 무시한다.
        if (
          keyboardTopRef.current === null ||
          keyboardTopRef.current !== keyboardTop ||
          measurementIdRef.current !== measurementId
        ) {
          return;
        }

        const footerBottom = y + height + footerOffset;

        const overlap =
          footerBottom - keyboardTop + KEYBOARD_GAP;

        setFooterOffset(Math.max(0, overlap));
      },
    );
  }, [keyboardTop, footerOffset]);

  useEffect(() => {
    if (keyboardTop === null) return;

    const frame = requestAnimationFrame(
      updateFooterPosition,
    );

    return () => cancelAnimationFrame(frame);
  }, [keyboardTop, updateFooterPosition]);

  return {
    footerRef,
    footerOffset,
    updateFooterPosition,
  };
}