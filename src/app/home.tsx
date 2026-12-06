import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import Sheet from '@/components/Sheet/Sheet';
import EventCreate from '@/features/EventCreate/EventCreate';
import HomeScreen from '@/screens/HomeScreen';
import { useCalendarStore } from '@/stores';

// # 상수 영역
const INITIAL_EVENT_DURATION_MINUTES = 60;

// # 함수 영역
function formatInitialDate(date: Date): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return `${year}. ${month}월 ${day}일`;
}

function formatInitialTime(date: Date): string {
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');

  return `${hour}:${minute}`;
}

// # Main component
// 월간 캘린더 화면. 날짜를 누르면 데일리 화면으로 이동한다
// 데일리 화면은 누른 날짜를 store의 선택 날짜(selectedDate)로 읽는다
export default function HomeRoute() {
  const { month } = useLocalSearchParams<{ month?: string }>();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const selectedDate = useCalendarStore(
    (state) => state.selectedDate,
  );

  // # 일정 생성 초기 날짜·시간
  const selectedDateParts = selectedDate.split('-').map(Number);

  const initialStart = new Date(
    selectedDateParts[0],
    selectedDateParts[1] - 1,
    selectedDateParts[2],
  );

  const now = new Date();

  initialStart.setHours(
    now.getHours(),
    now.getMinutes(),
    0,
    0,
  );

  const initialEnd = new Date(
    initialStart.getTime() +
      INITIAL_EVENT_DURATION_MINUTES * 60 * 1000,
  );

  // # 시트 이벤트
  const handleOpenCreate = () => {
    setIsCreateOpen(true);
  };

  const handleCloseCreate = () => {
    setIsCreateOpen(false);
  };

  return (
    <>
      <HomeScreen
        targetMonth={month}
        onTargetMonthShown={() =>
          router.setParams({ month: undefined })
        }
        onPressDate={() => router.push('/daily')}
        onPressYear={(year) =>
          router.push({
            pathname: '/yearly',
            params: { year },
          })
        }
        onPressCreate={handleOpenCreate}
      />

      {isCreateOpen && (
        <Sheet onClose={handleCloseCreate}>
          <EventCreate
            startDate={formatInitialDate(initialStart)}
            startTime={formatInitialTime(initialStart)}
            endDate={formatInitialDate(initialEnd)}
            endTime={formatInitialTime(initialEnd)}
            onCreated={handleCloseCreate}
          />
        </Sheet>
      )}
    </>
  );
}