import type { RecurrenceType } from '@/apis/eventType';
import type { ActionItemStatus } from '@/apis/actionItemType';

// # 타입 영역
export type EventFormMode = 'create' | 'view';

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