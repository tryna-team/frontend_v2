import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { ApiError } from '@/apis/error';

interface SplashProps {
  /** 앱 시작 준비(useAppReady)가 끝났는지 */
  isAppReady: boolean;
  error: ApiError | null;
  onRetry: () => void;
}

// 추가 예정: 디자인이 나오면 화면 전체를 덮는 스플래시를 그리고, 네이티브 스플래시는 이 화면이 그려진 직후(onLayout) 숨긴다
// 추가 예정: 최소 표시 시간·종료 애니메이션도 여기서 처리하고, 끝나면 null을 반환해 뒤의 앱 화면이 드러나게 한다

/**
 * 앱 시작 스플래시. 루트 레이아웃이 앱 화면 위에 겹쳐 그리며, 스플래시 처리는 이 파일에서만 한다.
 * 앱 시작 준비가 끝날 때까지 네이티브 스플래시를 유지한다.
 * 초기화에 실패하면 오류 안내 및 재시도 화면을 표시한다.
 */
export default function Splash({
  isAppReady,
  error,
  onRetry,
}: SplashProps) {
  const [hasHiddenNativeSplash, setHasHiddenNativeSplash] =
    useState(false);

  useEffect(() => {
    // 준비가 끝나 Stack이 그려진 직후에 숨긴다.
    if (isAppReady) {
      SplashScreen.hide();
    }
  }, [isAppReady]);

  if (isAppReady) {
    return null;
  }

  // 최초 초기화 중에는 네이티브 스플래시를 유지한다.
  if (!error && !hasHiddenNativeSplash) {
    return null;
  }

  // TODO: 스플래시 및 인증 오류 화면 디자인 확정 후 TDS 적용
  return (
    <View
      style={styles.container}
      onLayout={() => {
        if (!hasHiddenNativeSplash) {
          SplashScreen.hide();
          setHasHiddenNativeSplash(true);
        }
      }}
    >
      {error ? (
        <>
          <Text style={styles.title}>
            앱을 시작할 수 없습니다.
          </Text>

          <Text style={styles.description}>
            {error.message}
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={onRetry}
            accessibilityRole="button"
          >
            <Text style={styles.retryButtonText}>
              다시 시도
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          <ActivityIndicator size="large" />

          <Text style={styles.description}>
            앱을 준비하고 있습니다.
          </Text>
        </>
      )}
    </View>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 16,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1630',
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
  },
  retryButton: {
    minHeight: 44,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#1C1630',
  },
  retryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});