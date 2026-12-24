import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import EventCreateSheet from '@/features/EventCreate/EventCreateSheet';
import YearlyScreen from '@/screens/YearlyScreen';
import { useCalendarStore } from '@/stores';
import { toMonthKey } from '@/utils/date';

// 연간 캘린더 화면. 월간 화면 Toolbar의 연도 버튼으로 연다 (?year=처음 보여 줄 해)
// 달을 누르면 월간 화면으로 돌아가면서 ?month=YYYY-MM으로 그 달을 넘긴다.
// 월간 화면이 스택에 없으면(웹에서 주소로 바로 연 경우) dismissTo가 지금 화면을 월간 화면으로 바꾼다
// 검색 결과를 누르면 월간 화면(home.tsx)처럼 일정 상세로 이동하고, 일정 날짜를 occurrenceDate로 같이 넘긴다
export default function YearlyRoute() {
  const { year } = useLocalSearchParams<{ year?: string }>();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  // 연간 화면에는 선택 날짜 표시가 없어, 일정 생성 시트는 오늘 날짜로 연다
  const today = useCalendarStore((state) => state.today);

  return (
    <>
      <YearlyScreen
        onPressSetting={(page) =>
          router.push({ pathname: '/setting/[page]', params: { page } })
        }
        initialYear={year ? Number(year) : undefined}
        onPressMonth={(pressedYear, month) =>
          router.dismissTo({ pathname: '/home', params: { month: toMonthKey(pressedYear, month) } })
        }
        onPressCreate={() => setIsCreateOpen(true)}
        onPressSearchResult={(eventId, date) =>
          router.push({
            pathname: '/event/[eventId]',
            params: { eventId: String(eventId), occurrenceDate: date ?? undefined },
          })
        }
      />

      {isCreateOpen && <EventCreateSheet date={today} onClose={() => setIsCreateOpen(false)} />}
    </>
  );
}
