import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useAppReady } from '@/hooks/useAppReady';
import { useTodaySync } from '@/hooks/useTodaySync';
import { appFonts } from '@/lib/fonts';
import { queryClient } from '@/lib/queryClient';
import Splash from '@/screens/Splash';
import { tempDesignValues } from '@/theme/tempDesignValues';

// 앱 시작 준비가 끝날 때까지 네이티브 스플래시를 유지한다. 첫 렌더보다 먼저 실행되도록 모듈 최상단에 둔다.
// 숨기는 시점은 Splash가 정한다.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { isReady, error, retry } = useAppReady();
  const [fontsLoaded, fontError] = useFonts(appFonts);
  useTodaySync();

  // 글꼴이 늦게 바뀌어 화면이 흔들리지 않도록 기다린다. 글꼴을 못 불러와도 앱은 기본 글꼴로 시작한다
  const isAppReady = isReady && (fontsLoaded || fontError !== null);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        {isAppReady && (
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="home" />
            {/* 월간 ↔ 연간은 Figma 프로토타입처럼 디졸브로 전환한다. 돌아갈 때도 같은 전환을 쓴다 */}
            <Stack.Screen
              name="yearly"
              options={{
                animation: 'fade',
                animationDuration: tempDesignValues.yearlyTransition.duration,
              }}
            />
            <Stack.Screen name="daily" />
            <Stack.Screen name="event/[eventId]" />
          </Stack>
        )}

        {/* 앱 화면 위에 겹쳐 그린다. 디자인된 스플래시가 생기면 앱 화면 위에서 사라지는 연출을 할 수 있다 */}
        <Splash
          isAppReady={isAppReady}
          error={error}
          onRetry={retry}
        />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}