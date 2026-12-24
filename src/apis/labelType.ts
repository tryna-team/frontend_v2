// # 타입 영역
// 서버가 받는 라벨 색 6가지. 화면 색(hex)과의 연결은 features/Label/labelColors.ts
export type LabelColorKey = 'GREEN' | 'BLUE' | 'APRICOT' | 'PINK' | 'YELLOW' | 'PURPLE';

// USER: 직접 만든 라벨, EXTERNAL_CALENDAR: 연결한 외부 캘린더, SYSTEM: 대한민국 공휴일(가상 라벨, labelId -1)
export type LabelKind = 'USER' | 'EXTERNAL_CALENDAR' | 'SYSTEM';

// # 라벨 한 개 (B108)
export type LabelResponse = {
  labelId: number;
  externalCalendarId: number | null;
  name: string;
  labelType: LabelKind;
  color: LabelColorKey;
  isDefault: boolean;
  isVisible: boolean;
  sortOrder: number;
};

// # 라벨 목록 조회·순서 변경 응답 (B108-1, B108-5)
export type LabelListResponse = {
  labels: LabelResponse[];
};

// # 라벨 생성 (B108-2)
export type LabelCreateRequest = {
  name: string;
  color: LabelColorKey;
};

// # 라벨 수정 (B108-3). 바꿀 값만 보낸다
export type LabelUpdateRequest = {
  name?: string;
  color?: LabelColorKey;
  isVisible?: boolean;
};

// # 라벨 삭제 (B108-4). 라벨에 있던 일정은 다른 라벨로 옮겨진다
export type LabelDeleteResponse = {
  deletedLabelId: number;
  movedEventCount: number;
  destinationLabelId: number;
  defaultLabelChanged: boolean;
};

// # 라벨 순서 변경 (B108-5)
export type LabelOrderUpdateRequest = {
  labelIds: number[];
};
