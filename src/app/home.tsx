import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import EventCreateSheet from '@/features/EventCreate/EventCreateSheet';
import HomeScreen from '@/screens/HomeScreen';
import { useCalendarStore } from '@/stores';

// # Main component
// 월간 캘린더 화면. 날짜를 누르면 데일리 화면으로 이동한다
// 데일리 화면은 누른 날짜를 store의 선택 날짜(selectedDate)로 읽는다
// 검색 결과를 누르면 일정 상세(/event/[eventId])로 이동한다. 일정 날짜는 occurrenceDate로 같이 넘긴다
// (v1은 이 값 없이 상세로 가면 준비/실행 항목 조회가 400이었다. 상세 화면은 아직 읽지 않는다)
// 날짜 없는 일정이면 undefined라 쿼리에서 빠진다
export default function HomeRoute() {
  const { month } = useLocalSearchParams<{ month?: string }>();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  // 일정 생성 시트는 선택한 날짜로 연다
  const selectedDate = useCalendarStore((state) => state.selectedDate);

  return (
    <>
      <HomeScreen
        onPressSetting={(page) =>
          router.push({ pathname: '/setting/[page]', params: { page } })
        }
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
        onPressSearchResult={(eventId, date) =>
          router.push({
            pathname: '/event/[eventId]',
            params: { eventId: String(eventId), occurrenceDate: date ?? undefined },
          })
        }
      />

      {isCreateOpen && (
        <EventCreateSheet date={selectedDate} onClose={() => setIsCreateOpen(false)} />
      )}
    </>
  );
}
