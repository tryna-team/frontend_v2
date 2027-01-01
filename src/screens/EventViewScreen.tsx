// TODO: 삭제 필요. /event/[eventId] 라우트에서만 쓰는 화면이라 라우트와 같이 삭제한다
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