// # 타입 영역
// 백엔드 ActionItemController(develop) DTO 기준. 날짜는 'YYYY-MM-DD', 일시는 'YYYY-MM-DDTHH:mm:ss'

// TIMED_ACTION: 시간이 정해진 실행 항목 / UNTIMED_PREP: 시간 없는 준비 항목
export type ActionItemType = 'TIMED_ACTION' | 'UNTIMED_PREP';

// NEEDS_CONFIRMATION은 명세서에 없지만 백엔드 enum에 있어서 함께 둔다
export type ActionItemStatus = 'PENDING' | 'COMPLETED' | 'NEEDS_CONFIRMATION';

export type ActionItemCreatedBy = 'SYSTEM' | 'USER';

// ## F103 일정 상세 내 준비/실행 항목 조회
export type EventActionItem = {
  actionItemId: number;
  title: string;
  itemType: ActionItemType;
  occurrenceDate: string | null; // 항목이 속한 일정 회차 날짜
  displayDate: string | null; // 캘린더 표시 날짜
  displayTime: string | null; // 캘린더 표시 일시
  offsetDays: number | null; // 부모 일정 기준 상대 일수 (예: -3)
  actionItemStatus: ActionItemStatus;
  createdBy: ActionItemCreatedBy;
  sourceTemplateId: string | null;
  completedAt: string | null; // 미완료면 null
};

export type EventActionItemResponse = {
  eventId: number;
  items: EventActionItem[];
};

// ## E106 준비/실행 항목 완료 상태 변경
export type ActionItemStatusUpdateRequest = {
  // 반복 일정의 특정 회차를 바꿀 때만 넣는다
  occurrenceDate?: string;
  actionItemStatus: ActionItemStatus;
};

export type ActionItemStatusUpdateResponse = {
  actionItemId: number;
  parentEventId: number;
  occurrenceDate: string | null;
  actionItemStatus: ActionItemStatus;
  completedAt: string | null;
};

// ## F104 캘린더 내 시간형 실행 항목 조회
export type TimedActionItem = {
  actionItemId: number;
  parentEventId: number;
  occurrenceDate: string | null;
  parentEventTitle: string;
  title: string;
  itemType: ActionItemType;
  displayDate: string | null;
  displayTime: string | null;
  actionItemStatus: ActionItemStatus;
  createdBy: ActionItemCreatedBy;
  completedAt: string | null;
};

export type TimedActionItemResponse = {
  date: string;
  items: TimedActionItem[];
};
