import type { RecurrenceType } from '@/apis/eventType';
import type { ActionItemStatus } from '@/apis/actionItemType';

// # 타입 영역
export type EventFormTodo = {
  id: number;
  actionItemId: number | null;
  value: string;
  date: string | null;
  displayTime: string | null;
  occurrenceDate: string | null;
  status: ActionItemStatus;
};

export type EventFormValues = {
  title: string;

  startDate: string | null;
  startTime: string | null;
  endDate: string | null;
  endTime: string | null;
  isAllDay: boolean;

  labelId: number | null;

  isRecurring: boolean;
  recurrenceType: RecurrenceType;
  recurrenceInterval: number | null;

  notification: string | null;
  todos: EventFormTodo[];

  location: string;
  url: string;
  memo: string;
};

// 폼 밖에서 쓰는 동작. ref로 받는다
export type EventFormHandle = {
  // 지금 입력된 값. 저장할 때 onSubmit에 넘기는 값과 같다
  getValues: () => EventFormValues;
};