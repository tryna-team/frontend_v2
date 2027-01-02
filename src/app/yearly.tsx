import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import EventCreateSheet from '@/features/EventCreate/EventCreateSheet';
import EventDetailSheet from '@/features/EventDetail/EventDetailSheet';
import YearlyScreen from '@/screens/YearlyScreen';
import { useCalendarStore } from '@/stores';
import { toMonthKey } from '@/utils/date';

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
export default function YearlyRoute() {
  const { year } = useLocalSearchParams<{
    year?: string;
  }>();

  const [eventSheet, setEventSheet] =
    useState<EventSheetState>(null);

  const today = useCalendarStore(
    (state) => state.today,
  );

  const handleCloseSheet = () => {
    setEventSheet(null);
  };

  return (
    <>
      <YearlyScreen
        onPressSetting={(page) =>
          router.push({
            pathname: '/setting/[page]',
            params: { page },
          })
        }
        initialYear={year ? Number(year) : undefined}
        onPressMonth={(pressedYear, month) =>
          router.dismissTo({
            pathname: '/home',
            params: {
              month: toMonthKey(pressedYear, month),
            },
          })
        }
        onPressCreate={() =>
          setEventSheet({
            mode: 'create',
            date: today,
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