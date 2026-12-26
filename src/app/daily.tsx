import { useState } from 'react';
import { router } from 'expo-router';

import EventCreateSheet from '@/features/EventCreate/EventCreateSheet';
import EventDetailSheet from '@/features/EventDetail/EventDetailSheet';
import DailyScreen from '@/screens/DailyScreen';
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
export default function DailyRoute() {
  const [eventSheet, setEventSheet] = useState<EventSheetState>(null);

  const selectedDate = useCalendarStore((state) => state.selectedDate);

  const handleCloseSheet = () => {
    setEventSheet(null);
  };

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
        onPressEvent={(eventId, occurrenceDate) =>
          setEventSheet({
            mode: 'detail',
            eventId: Number(eventId),
            occurrenceDate: occurrenceDate ?? null,
          })
        }
        onPressCreate={() =>
          setEventSheet({
            mode: 'create',
            date: selectedDate,
          })
        }
      />

      {eventSheet?.mode === 'create' && (
        <EventCreateSheet date={eventSheet.date} onClose={handleCloseSheet} />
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
