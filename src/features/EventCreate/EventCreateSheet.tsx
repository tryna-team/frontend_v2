import { useRef, useState } from 'react';

import Sheet, { type SheetHandle } from '@/components/Sheet/Sheet';
import { parseDateKey } from '@/utils/date';

import EventCreate from './EventCreate';
import { formatInitialDate, formatTime } from './utils/date';

// # 타입 영역
type EventCreateSheetProps = {
  // 일정을 시작할 날짜 ('YYYY-MM-DD'). 시작 시각은 시트를 연 시각으로 채운다
  date: string;
  // 시트를 닫을 때와 일정을 만든 뒤에 부른다
  onClose: () => void;
};

// # 상수 영역
const INITIAL_EVENT_DURATION_MINUTES = 60;

// # 함수 영역
// 그 날짜의 지금 시각에 시작해서 1시간 뒤에 끝나는 기간
function getInitialPeriod(date: string) {
  const start = parseDateKey(date);
  const now = new Date();
  start.setHours(now.getHours(), now.getMinutes(), 0, 0);

  const end = new Date(start.getTime() + INITIAL_EVENT_DURATION_MINUTES * 60 * 1000);

  return { start, end };
}

// # Main component
// 일정 생성 시트. Footer "+"가 있는 화면에서 열린 동안만 렌더링한다
export default function EventCreateSheet({ date, onClose }: EventCreateSheetProps) {
  // 시트를 연 순간 한 번만 계산한다. 열어 둔 동안 시간이 지나도 초기값이 바뀌지 않는다
  const [{ start, end }] = useState(() => getInitialPeriod(date));
  // 저장에 성공하면 드래그로 닫을 때처럼 내려가는 애니메이션 뒤에 닫는다
  const sheetRef = useRef<SheetHandle>(null);

  return (
    <Sheet ref={sheetRef} onClose={onClose}>
      <EventCreate
        startDate={formatInitialDate(start)}
        startTime={formatTime(start)}
        endDate={formatInitialDate(end)}
        endTime={formatTime(end)}
        onCreated={() => sheetRef.current?.close()}
      />
    </Sheet>
  );
}
