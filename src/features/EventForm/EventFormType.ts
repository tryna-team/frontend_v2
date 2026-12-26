import type {
  ActionItemType,
  RecurrenceType,
} from '@/apis/eventType';

import type { ActionItemStatus } from '@/apis/actionItemType';

// # 타입 영역
export type EventFormMode = 'create' | 'view';

// # 추천 항목 원본 정보
export type TodoRecommendation = {
  requestId: string;
  candidateId: string;
  sourceCode: string | null;

  originalTitle: string;
  originalDate: string | null;
  originalOffsetDays: number | null;

  itemType: ActionItemType;

  isEdited: boolean;
};

// # Todo
export type EventFormTodo = {
  id: number;
  actionItemId: number | null;

  value: string;
  date: string | null;
  displayTime: string | null;
  occurrenceDate: string | null;

  status: ActionItemStatus;

  recommendation?: TodoRecommendation;
};

// # 일정 폼 데이터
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

  rejectedRecommendations?: TodoRecommendation[];

  location: string;
  url: string;
  memo: string;
};