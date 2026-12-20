import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import EventCreateSheet from '@/features/EventCreate/EventCreateSheet';
import HomeScreen from '@/screens/HomeScreen';
import { useCalendarStore } from '@/stores';

// # Main component
// 월간 캘린더 화면. 날짜를 누르면 데일리 화면으로 이동한다
// 데일리 화면은 누른 날짜를 store의 선택 날짜(selectedDate)로 읽는다
export default function HomeRoute() {
  const { month } = useLocalSearchParams<{ month?: string }>();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  // 일정 생성 시트는 선택한 날짜로 연다
  const selectedDate = useCalendarStore((state) => state.selectedDate);

  return (
    <>
      <HomeScreen
        targetMonth={month}
        onTargetMonthShown={() => router.setParams({ month: undefined })}
        onPressDate={() => router.push('/daily')}
        onPressYear={(year) =>
          router.push({
            pathname: '/yearly',
            params: { year },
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
