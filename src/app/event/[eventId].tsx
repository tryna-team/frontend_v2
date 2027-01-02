// TODO: 삭제 필요
// 일정 상세는 이제 각 화면(daily·home·yearly)에서 시트(EventDetailSheet)로 바로 연다
// 이 라우트로 이동하는 코드가 없고, EventViewScreen도 이 라우트에서만 쓰므로 같이 삭제한다
import { router, useLocalSearchParams } from 'expo-router';

import EventViewScreen from '@/screens/EventViewScreen';
import { parseDateKey, toDateKey } from '@/utils/date';

// # 함수 영역

// ## 일정 ID 검증
function parseEventId(value: string): number | null {
  if (!/^\d+$/.test(value)) {
    return null;
  }

  const id = Number(value);

  return Number.isSafeInteger(id) && id > 0
    ? id
    : null;
}

// ## 회차 날짜 검증
function parseOccurrenceDate(
  value?: string,
): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  return toDateKey(parseDateKey(value)) === value
    ? value
    : null;
}

// # Main component
export default function EventDetailRoute() {
  const { eventId, occurrenceDate } = useLocalSearchParams<{
    eventId: string;
    occurrenceDate?: string;
  }>();

  return (
    <EventViewScreen
      eventId={parseEventId(eventId)}
      occurrenceDate={parseOccurrenceDate(occurrenceDate)}
      onPressBack={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/home');
        }
      }}
    />
  );
}