import EventDetailSheet from '@/features/EventDetail/EventDetailSheet';

// # 타입 영역
type EventViewScreenProps = {
  eventId: number | null;
  occurrenceDate: string | null;
  onPressBack: () => void;
};

// # Main component
export default function EventViewScreen({
  eventId,
  occurrenceDate,
  onPressBack,
}: EventViewScreenProps) {
  return (
    <EventDetailSheet
      eventId={eventId}
      occurrenceDate={occurrenceDate}
      onClose={onPressBack}
    />
  );
}