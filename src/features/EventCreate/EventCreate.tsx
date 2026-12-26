import { useRef, useState } from 'react';
import { Alert } from 'react-native';

import type {
  ActionItemSaveItem,
  EventCreateRequest,
} from '@/apis/eventType';

import { useCreateEvent } from '@/hooks/useEventMutations';

import EventForm from '@/features/EventForm/EventForm';
import type { EventFormValues } from '@/features/EventForm/EventFormType';

// # 상수 영역
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

// # 타입 영역
type EventCreateProps = {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  onCreated?: () => void;
};

// # 함수 영역

// ## 부모 일정 시작일과 Todo 실행일의 날짜 차이 계산
function getOffsetDays(
  startDate: string,
  targetDate: string,
): number {
  // YYYY-MM-DD 문자열은 UTC 기준으로 계산해
  // 시간대에 따른 날짜 차이 오차를 방지한다.
  const start = Date.parse(startDate);
  const target = Date.parse(targetDate);

  return (target - start) / MILLISECONDS_PER_DAY;
}

// ## 폼 데이터 → 일정 생성 요청 데이터
function buildCreateRequest(
  values: EventFormValues,
): EventCreateRequest {
  const actionItems: ActionItemSaveItem[] = values.todos
    .filter((todo) => todo.value.trim().length > 0)
    .map((todo) => ({
      title: todo.value.trim(),

      itemType: todo.date
        ? 'TIMED_ACTION'
        : 'UNTIMED_PREP',

      createdBy: 'USER',

      occurrenceDate: values.startDate,
      displayDate: todo.date,
      displayTime: null,

      offsetDays:
        values.isRecurring &&
        values.startDate &&
        todo.date
          ? getOffsetDays(values.startDate, todo.date)
          : null,
    }));

  return {
    eventTitle: values.title.trim(),
    description: values.memo.trim() || null,

    startDate: values.startDate,
    startTime: values.isAllDay ? null : values.startTime,
    endDate: values.endDate,
    endTime: values.isAllDay ? null : values.endTime,
    isAllDay: values.isAllDay,

    location: values.location.trim() || null,

    isRecurring: values.isRecurring,
    recurrenceType: values.recurrenceType,
    recurrenceInterval: values.recurrenceInterval ?? 1,

    labelId: values.labelId,

    actionItems:
      actionItems.length > 0
        ? {
            items: actionItems,
            feedbackLogs: [],
          }
        : null,
  };
}

// ## 일정 기간 검증
function isValidPeriod(values: EventFormValues): boolean {
  const {
    startDate,
    startTime,
    endDate,
    endTime,
    isAllDay,
  } = values;

  if (!startDate || !endDate) {
    return false;
  }

  if (!isAllDay && (!startTime || !endTime)) {
    return false;
  }

  if (endDate < startDate) {
    return false;
  }

  if (
    startDate === endDate &&
    startTime &&
    endTime &&
    endTime < startTime
  ) {
    return false;
  }

  return true;
}

// # Main component
export default function EventCreate({
  startDate,
  startTime,
  endDate,
  endTime,
  onCreated,
}: EventCreateProps) {
  // # 일정 생성 초기값
  const [initialValues] = useState<EventFormValues>(() => ({
    title: '',

    startDate,
    startTime,
    endDate,
    endTime,
    isAllDay: false,

    labelId: null,

    isRecurring: false,
    recurrenceType: 'NONE',
    recurrenceInterval: null,

    notification: null,
    todos: [],

    location: '',
    url: '',
    memo: '',
  }));

  // # 중복 저장 방지
  const isSubmittingRef = useRef(false);
  const isCompletedRef = useRef(false);

  // # API Hook
  const createEventMutation = useCreateEvent();

  // # 일정 생성 이벤트
  const handleCreateEvent = async (
    values: EventFormValues,
  ) => {
    if (
      isCompletedRef.current ||
      isSubmittingRef.current ||
      createEventMutation.isPending
    ) {
      return;
    }

    if (!values.title.trim()) {
      Alert.alert(
        '일정 생성',
        '제목을 입력해 주세요.',
      );

      return;
    }

    if (!isValidPeriod(values)) {
      Alert.alert(
        '일정 생성',
        '시작 및 종료 날짜와 시간을 확인해 주세요.',
      );

      return;
    }

    isSubmittingRef.current = true;

    try {
      const request = buildCreateRequest(values);

      const response =
        await createEventMutation.mutateAsync(request);

      console.log(
        '[C104] 일정 생성 성공:',
        response.eventId,
      );

      // 생성 완료 후 시트가 닫힐 때까지 중복 저장 방지
      isCompletedRef.current = true;

      onCreated?.();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : '일정 생성에 실패했습니다.';

      Alert.alert('일정 생성 실패', message);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  // # Main UI
  return (
    <EventForm
      initialValues={initialValues}
      isSubmitting={createEventMutation.isPending}
      onSubmit={handleCreateEvent}
    />
  );
}