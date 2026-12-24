
import type { EventSourceType, EventStatus } from './types';

// # 공통 타입
export type RecurrenceType =
  | 'NONE'
  | 'DAILY'
  | 'WEEKLY'
  | 'MONTHLY'
  | 'YEARLY'
  | 'CUSTOM';

export type RecurrenceDayOfWeek =
  | 'NONE'
  | 'MON'
  | 'TUE'
  | 'WED'
  | 'THU'
  | 'FRI'
  | 'SAT'
  | 'SUN';

export type EventScope = 'SINGLE' | 'THIS_AND_FUTURE';

export type ActionItemType =
  | 'TIMED_ACTION'
  | 'UNTIMED_PREP'
  | 'UNRESOLVED';

export type ActionItemStatus =
  | 'PENDING'
  | 'COMPLETED'
  | 'NEEDS_CONFIRMATION'
  | 'DELETED';

export type ActionItemCreatedBy =
  | 'SYSTEM'
  | 'USER'
  | 'USER_EDITED';

export type ActionFeedbackType =
  | 'SELECTED'
  | 'REJECTED'
  | 'EDITED'
  | 'USER_ADDED';

// # ActionItem 타입
export type ActionItemSaveItem = {
  title: string;
  itemType: ActionItemType;
  occurrenceDate?: string | null;
  displayDate?: string | null;
  displayTime?: string | null;
  offsetDays?: number | null;
  createdBy: ActionItemCreatedBy;
  sourceTemplateId?: string | null;
};

export type ActionItemFeedback = {
  sourceTemplateId?: string | null;
  actionType: ActionFeedbackType;
  originalTitle?: string | null;
  editedTitle?: string | null;
  reason?: string | null;
};

export type ActionItemSaveRequest = {
  items: ActionItemSaveItem[];
  feedbackLogs: ActionItemFeedback[];
};

export type ActionItemSaveResponse = {
  actionItemId: number;
  parentEventId: number;
  occurrenceDate: string | null;
  title: string;
  itemType: ActionItemType;
  displayDate: string | null;
  displayTime: string | null;
  actionItemStatus: ActionItemStatus;
  createdBy: ActionItemCreatedBy;
};

// # 일정 공통 입력 타입
type EventBaseRequest = {
  eventTitle: string;
  description?: string | null;
  startDate?: string | null;
  startTime?: string | null;
  endDate?: string | null;
  endTime?: string | null;
  isAllDay?: boolean | null;
  location?: string | null;
  isRecurring?: boolean | null;
  recurrenceType?: RecurrenceType | null;
  recurrenceInterval?: number | null;
  recurrenceEndDate?: string | null;
  labelId?: number | null;
};

// # 일정 생성 (C104)
export type EventEntityRequest = {
  name: string;
  role: string;
};

export type EventCreateRequest = EventBaseRequest & {
  eventType?: string | null;
  actionItems?: ActionItemSaveRequest | null;
  activityCode?: string | null;
  entities?: EventEntityRequest[] | null;
};

export type EventCreateResponse = {
  eventId: number;
  status: EventStatus;
  sourceType: EventSourceType;
  isRecurring: boolean;
  recurrenceType: RecurrenceType;
  recurrenceInterval: number | null;
  recurrenceDayOfWeek: RecurrenceDayOfWeek | null;
  recurrenceDayOfMonth: number | null;
  recurrenceEndDate: string | null;
  labelId: number | null;
  createdAt: string;
  savedActionItems: ActionItemSaveResponse[];
};

// # 일정 상세 조회 (B104)
export type EventDetailResponse = {
  eventId: number;
  eventTitle: string;
  description: string | null;
  startDate: string | null;
  startTime: string | null;
  endDate: string | null;
  endTime: string | null;
  isAllDay: boolean;
  isRecurring: boolean;
  recurrenceType: RecurrenceType;
  recurrenceInterval: number | null;
  recurrenceDayOfWeek: RecurrenceDayOfWeek | null;
  recurrenceDayOfMonth: number | null;
  recurrenceEndDate: string | null;
  location: string | null;
  labelId: number | null;
  eventTypeCandidate: string | null;
  eventType: string | null;
  sourceType: EventSourceType;
  status: EventStatus;
  externalEventId: string | null;
  provider: string | null;
};

// # 일정 수정 (C107)
export type EventUpdateActionItem = {
  actionItemId?: number | null;
  title: string;
  itemType: ActionItemType;
  occurrenceDate?: string | null;
  displayDate?: string | null;
  displayTime?: string | null;
  offsetDays?: number | null;
  actionItemStatus?: ActionItemStatus | null;
  createdBy: ActionItemCreatedBy;
  sourceTemplateId?: string | null;
};

export type EventUpdateActionItems = {
  items: EventUpdateActionItem[];
  deletedActionItemIds: number[];
};

export type EventUpdateRequest = EventBaseRequest & {
  occurrenceDate?: string | null;
  updateScope: EventScope;
  actionItems?: EventUpdateActionItems | null;
};

export type EventUpdateResponse = {
  eventId: number;
  updateScope: EventScope;
  updateStatus: EventStatus;
  affectedEventCount: number;
  adjustedActionItemCount: number;
  requiresActionItemReview: boolean;
  isRecurring: boolean;
  recurrenceType: RecurrenceType;
  recurrenceInterval: number | null;
  recurrenceDayOfWeek: RecurrenceDayOfWeek | null;
  recurrenceDayOfMonth: number | null;
  recurrenceEndDate: string | null;
  labelId: number | null;
  updatedAt: string;
};

// # 일정 삭제 (C106)
export type EventDeleteRequest = {
  deleteScope: EventScope;
  cascade: boolean;
  occurrenceDate?: string | null;
};

export type EventDeleteResponse = {
  eventId: number;
  deleteScope: EventScope;
  deletionStatus: EventStatus;
  affectedEventCount: number;
  affectedActionItemCount: number;
};

// # 일정 키워드 검색 (B107)
// GET /api/v1/events/search?keyword= 의 응답 (백엔드 EventSearchResponse 기준)
// 일정 제목과 준비/실행 항목 제목에서 검색한다. 외부 캘린더 연동 일정은 검색 대상이 아니다
export type EventSearchResultType = 'EVENT' | 'ACTION_ITEM';

export type EventSearchLabel = {
  labelId: number;
  name: string;
  /** 서버 LabelColor 값 (대문자) */
  color: 'GREEN' | 'BLUE' | 'APRICOT' | 'PINK' | 'YELLOW' | 'PURPLE';
};

/** ACTION_ITEM이면 label·date·startTime·endTime·location은 항목이 아니라 부모 일정의 값이다 */
export type EventSearchResult = {
  type: EventSearchResultType;
  /** ACTION_ITEM이면 부모 일정 id (상세 화면 이동에 쓴다) */
  eventId: number;
  /** EVENT면 null */
  actionItemId: number | null;
  /** 라벨이 없는 일정이면 null */
  label: EventSearchLabel | null;
  /** 검색된 일정 또는 항목의 제목 */
  title: string;
  /** ACTION_ITEM의 부모 일정 제목. EVENT면 null */
  parentEventTitle: string | null;
  /**
   * 'YYYY-MM-DD'. 일정의 시작 날짜이고, 날짜 없는 일정이면 null.
   * 반복 일정도 회차 날짜가 아니라 시작 날짜(첫 회차)가 온다
   */
  date: string | null;
  /** 'HH:mm'. 서버는 시작 시간이 없는 일정을 하루종일로 저장해서, null이면 하루종일 일정이다 */
  startTime: string | null;
  /** 'HH:mm'. 종료 시간이 없으면 null */
  endTime: string | null;
  location: string | null;
};

/**
 * results는 서버가 정렬해서 준다. 일정 단위로 아래 순서로 놓는다.
 * 1. 제목이 검색된 일정: 오늘과 가까운 날짜 순 (같으면 이른 날짜 → 이른 시작 시간, 날짜 없는 일정은 끝).
 *    각 일정 바로 뒤에 그 일정에서 검색된 항목이 actionItemId 순으로 붙는다
 * 2. 항목만 검색된 일정의 항목: 같은 순서로 1 뒤에 붙는다
 * 그래서 같은 날짜가 떨어져서 두 번 나올 수 있고, 지난 날짜와 다가올 날짜가 섞여 있다
 */
export type EventSearchResponse = {
  /** 앞뒤 공백을 지운 검색어 */
  keyword: string;
  /** 결과가 없으면 빈 배열 */
  results: EventSearchResult[];
};
