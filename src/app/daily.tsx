import { router } from 'expo-router';

import DailyScreen from '@/screens/DailyScreen';

// # Main component
// 데일리 화면. 월간 캘린더(/home)에서 누른 날짜를 store의 선택 날짜(selectedDate)로 읽는다
export default function DailyRoute() {
  return (
    <DailyScreen
      onPressBack={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/home');
        }
      }}
      onPressEvent={(eventId) =>
        router.push({
          pathname: '/event/[eventId]',
          params: { eventId: String(eventId) },
        })
      }
      // TODO: 일정 생성 시트 연결 (home.tsx의 EventCreate 시트를 공용으로 빼면서)
    />
  );
}
