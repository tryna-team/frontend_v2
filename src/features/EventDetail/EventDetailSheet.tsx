import { useRef } from 'react';

import Sheet, {
  type SheetHandle,
} from '@/components/Sheet/Sheet';

import EventDetail from './EventDetail';

// # 타입 영역
type EventDetailSheetProps = {
  eventId: number | null;
  occurrenceDate: string | null;
  onClose: () => void;
};

// # Main component
export default function EventDetailSheet({
  eventId,
  occurrenceDate,
  onClose,
}: EventDetailSheetProps) {
  const sheetRef = useRef<SheetHandle>(null);

  return (
    <Sheet ref={sheetRef} onClose={onClose}>
      <EventDetail
        eventId={eventId}
        occurrenceDate={occurrenceDate}
        onSaved={() => sheetRef.current?.close()}
      />
    </Sheet>
  );
}