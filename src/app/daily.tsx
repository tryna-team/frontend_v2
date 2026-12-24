import { useState } from 'react';
import { router } from 'expo-router';

import EventCreateSheet from '@/features/EventCreate/EventCreateSheet';
import DailyScreen from '@/screens/DailyScreen';
import { useCalendarStore } from '@/stores';

// # Main component
// 데일리 화면. 월간 캘린더(/home)에서 누른 날짜를 store의 선택 날짜(selectedDate)로 읽는다
export default function DailyRoute() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  // 일정 생성 시트는 지금 보고 있는 날짜로 연다
  const selectedDate = useCalendarStore((state) => state.selectedDate);

  return (
    <>
      <DailyScreen
        onPressSetting={(page) =>
          router.push({ pathname: '/setting/[page]', params: { page } })
        }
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
        onPressCreate={() => setIsCreateOpen(true)}
      />

      {isCreateOpen && (
        <EventCreateSheet date={selectedDate} onClose={() => setIsCreateOpen(false)} />
      )}
    </>
  );
}
