// # 공통 API 응답 타입
export type ApiResponse<T = null> = {
  success: boolean;
  code: string;
  message: string;
  data: T | null;
};

// # 공통 API 에러 응답 타입
export type ApiErrorResponse = ApiResponse<null>;

// # 사용자 권한 타입
// GUEST: 비회원, USER: 정식 회원, NONE: 사용자 상태 조회(GET /users/status) 응답과 맞추기 위한 값
export type UserRole = 'GUEST' | 'USER' | 'NONE';

// # 캘린더 타입
// v1(tryna_v1/frontend/src/apis/types/calendar.ts)의 캘린더 타입 중 월간 캘린더에 필요한 것만 옮겼다.
// API 연동 시 B101 응답 타입(CalendarMainResponseData 등)을 함께 추가한다

/** events 도메인 status. "DRAFT"(1차 파싱 단계), "CONFIRMED"(최종 저장 완료)만 확인됨 */
export type EventStatus = 'DRAFT' | 'CONFIRMED' | string;

/** 일정 생성 경로. "USER_NATURAL_LANGUAGE"만 확인됨 (외부 캘린더 연동 일정은 다른 값일 수 있음) */
export type EventSourceType = 'USER_NATURAL_LANGUAGE' | string;

/** 날짜 하나의 일정 요약. B101 응답의 monthlyEventDays 항목 */
export type CalendarEventDaySummary = {
  date: string; // 'YYYY-MM-DD'
  eventCount: number;
  hasEvent: boolean;
  /**
   * 그 날짜에 표시할 일정. 여러 날 일정은 걸친 날짜마다 반복해서 온다.
   * 서버가 미리보기 개수를 제한하면 eventCount보다 적게 올 수 있다.
   */
  previewEvents: CalendarEventDetail[];
};

/** 일정 한 건. B101의 previewEvents·selectedDateEvents, B103의 events가 같은 모양 */
export type CalendarEventDetail = {
  eventId: number;
  title: string;
  startDate: string; // 'YYYY-MM-DD'
  startTime: string | null;
  endDate: string | null; // 'YYYY-MM-DD'. 종일·미정 일정이면 null
  endTime: string | null;
  isAllDay: boolean;
  location: string | null;
  /** 일정에 붙은 라벨. 라벨 목록(B108)의 색상과 이어서 블록 색을 정한다 */
  labelId: number | null;
  sourceType: EventSourceType;
  status: EventStatus;
};

// # 검색 타입 (검색 API: B107 키워드 검색)
// GET /events/search?keyword= 의 응답 타입. v1(tryna_v1/frontend/src/apis/types/event.ts)에서 그대로 옮겼다.
// 응답 본문은 공통 래퍼에 담겨 온다: ApiResponse<EventSearchResponse>
// TODO: Figma 검색 결과에는 준비 항목의 완료 여부(체크)와, 다른 날짜 일정에 딸린 항목의 부모 일정 날짜
//       ("이벤트 10월 3일")가 보이는데 B107 응답에는 없다. 백엔드에 필드 추가 여부를 확인한다

/**
 * 검색 API: 검색 결과의 종류.
 * 일정 제목뿐 아니라 준비/실행 항목 제목에서도 검색되며, 항목이 걸린 경우 부모 일정 정보와 함께 내려온다.
 */
export type EventSearchResultType = 'EVENT' | 'ACTION_ITEM';

/** 검색 API: 결과에 함께 오는 라벨. 색상까지 들어와서 라벨 목록(B108)을 따로 조회할 필요가 없다 */
export type EventSearchLabel = {
  labelId: number;
  name: string;
  /** 서버는 대문자로 준다 (예: "GREEN") */
  color: string;
};

/** 검색 API: 검색 결과 한 건 */
export type EventSearchResult = {
  type: EventSearchResultType;
  /** ACTION_ITEM이면 그 항목이 속한 부모 일정의 id (상세 화면 이동에 사용) */
  eventId: number;
  /** EVENT면 null */
  actionItemId: number | null;
  /** 라벨이 없는 일정이면 null */
  label: EventSearchLabel | null;
  title: string;
  /** ACTION_ITEM일 때만 채워지는 부모 일정 제목. EVENT면 null */
  parentEventTitle: string | null;
  /** 'YYYY-MM-DD'. 그 일정(또는 항목)이 걸린 날짜라 반복 일정의 회차와도 맞는다 */
  date: string;
  /** 'HH:mm'. 하루 종일 일정이면 null */
  startTime: string | null;
  /** 'HH:mm'. 종료 시간이 없으면 null */
  endTime: string | null;
  location: string | null;
};

/**
 * 검색 API: B107 응답 data.
 * results 정렬은 서버가 한다 (오늘 기준 날짜가 가까운 순 → 같은 날짜면 시작 시간이 빠른 순 → 날짜 없는 일정은 하단).
 * 프론트에서 다시 정렬하면 이 순서가 깨지므로 받은 순서를 그대로 렌더링한다.
 */
export type EventSearchResponse = {
  /** 서버가 돌려주는 검색어 (요청한 keyword와 같다) */
  keyword: string;
  /** 결과가 없으면 빈 배열 (이 경우에도 200) */
  results: EventSearchResult[];
};
