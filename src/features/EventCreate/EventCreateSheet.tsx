import { useRef, useState } from 'react';

import Sheet, { type SheetHandle } from '@/components/Sheet/Sheet';
import { parseDateKey, toDateKey } from '@/utils/date';

import { formatTime } from '@/features/EventForm/utils/date';

import EventCreate from './EventCreate';

// # 타입 영역
type EventCreateSheetProps = {
  // 일정을 시작할 날짜 ('YYYY-MM-DD')
  date: string;

  // 시트를 닫을 때와 일정을 만든 뒤에 부른다
  onClose: () => void;
};

// # 상수 영역
const TIME_INTERVAL = 5;
const INITIAL_EVENT_DURATION_MINUTES = 60;

// # 함수 영역
// 선택한 날짜의 현재 시각을 5분 단위로 올림하고,
// 시작 시각으로부터 1시간 뒤를 종료 시각으로 설정한다.
function getInitialPeriod(date: string) {
  const start = parseDateKey(date);
  const now = new Date();

  const roundedMinutes =
    Math.ceil(now.getMinutes() / TIME_INTERVAL) * TIME_INTERVAL;

  start.setHours(
    now.getHours(),
    roundedMinutes,
    0,
    0,
  );

  const end = new Date(
    start.getTime() +
      INITIAL_EVENT_DURATION_MINUTES * 60 * 1000,
  );

  return { start, end };
}

// # Main component
export default function EventCreateSheet({
  date,
  onClose,
}: EventCreateSheetProps) {
  // 시트를 연 순간 한 번만 초기 기간을 계산한다.
  const [{ start, end }] = useState(() =>
    getInitialPeriod(date),
  );

  const sheetRef = useRef<SheetHandle>(null);

  return (
    <Sheet ref={sheetRef} onClose={onClose}>
      <EventCreate
        startDate={toDateKey(start)}
        startTime={formatTime(start)}
        endDate={toDateKey(end)}
        endTime={formatTime(end)}
        onCreated={() => sheetRef.current?.close()}
      />
    </Sheet>
  );
}