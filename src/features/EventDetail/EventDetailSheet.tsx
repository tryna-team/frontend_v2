import { useRef } from 'react';
import { Alert, Platform } from 'react-native';

import Sheet, {
  type SheetHandle,
} from '@/components/Sheet/Sheet';

import EventDetail, {
  type EventDetailHandle,
} from './EventDetail';

// # 상수 영역
const DISCARD_TITLE = '일정 수정';
const DISCARD_MESSAGE =
  '저장하지 않은 변경 사항을 폐기하시겠습니까?';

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
  const detailRef = useRef<EventDetailHandle>(null);

  // # 닫기 전 확인
  // 바꾼 내용이 있으면 폐기할지 묻는다. 저장 후 닫기(sheetRef.close)는 묻지 않는다
  const confirmClose = (close: () => void) => {
    if (!detailRef.current?.hasUnsavedChanges()) {
      close();
      return;
    }

    // 웹에서는 Alert.alert가 아무것도 띄우지 않아서 브라우저 확인 창을 쓴다
    if (Platform.OS === 'web') {
      if (window.confirm(DISCARD_MESSAGE)) {
        close();
      }

      return;
    }

    // TODO: 디자인 확정 후 폐기 확인 창 교체
    Alert.alert(
      DISCARD_TITLE,
      DISCARD_MESSAGE,
      [
        {
          text: '취소',
          style: 'cancel',
        },
        {
          text: '폐기',
          style: 'destructive',
          onPress: close,
        },
      ],
    );
  };

  return (
    <Sheet
      ref={sheetRef}
      onClose={onClose}
      onBeforeClose={confirmClose}
    >
      <EventDetail
        ref={detailRef}
        eventId={eventId}
        occurrenceDate={occurrenceDate}
        onSaved={() => sheetRef.current?.close()}
      />
    </Sheet>
  );
}
