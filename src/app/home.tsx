import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import EventCreateSheet from '@/features/EventCreate/EventCreateSheet';
import EventDetailSheet from '@/features/EventDetail/EventDetailSheet';
import HomeScreen from '@/screens/HomeScreen';
import { useCalendarStore } from '@/stores';

// # 타입 영역
type EventSheetState =
  | {
      mode: 'create';
      date: string;
    }
  | {
      mode: 'detail';
      eventId: number;
      occurrenceDate: string | null;
    }
  | null;

// # Main component
export default function HomeRoute() {
  const { month } = useLocalSearchParams<{
    month?: string;
  }>();

  const [eventSheet, setEventSheet] =
    useState<EventSheetState>(null);

  const selectedDate = useCalendarStore(
    (state) => state.selectedDate,
  );

  const handleCloseSheet = () => {
    setEventSheet(null);
  };

  return (
    <>
      <HomeScreen
        onPressSetting={(page) =>
          router.push({
            pathname: '/setting/[page]',
            params: { page },
          })
        }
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
        onPressCreate={() =>
          setEventSheet({
            mode: 'create',
            date: selectedDate,
          })
        }
        // 검색 결과의 date(B107)는 반복 일정이면 첫 회차 시작일이라, 반복 일정은 첫 회차가 열린다
        // TODO: 검색에서 연 반복 일정의 회차 처리 백엔드 논의 필요 (B104 occurrenceDate 또는 B107 회차 날짜)
        onPressSearchResult={(eventId, date) =>
          setEventSheet({
            mode: 'detail',
            eventId: Number(eventId),
            occurrenceDate: date ?? null,
          })
        }
      />

      {eventSheet?.mode === 'create' && (
        <EventCreateSheet
          date={eventSheet.date}
          onClose={handleCloseSheet}
        />
      )}

      {eventSheet?.mode === 'detail' && (
        <EventDetailSheet
          eventId={eventSheet.eventId}
          occurrenceDate={eventSheet.occurrenceDate}
          onClose={handleCloseSheet}
        />
      )}
    </>
  );
}