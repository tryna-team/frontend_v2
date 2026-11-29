import type { EventSearchResult } from '@/apis/types';
import type { EventContentProps, EventMetaProps } from '@/components/Event/EventType';

// # 백엔드 확인 필요 (검색 API: B107)
// 아래 1·2는 필드가 추가된다고 가정하고 AssumedSearchResultFields에 먼저 정의했다.
// 확정되면 가정 필드를 apis/types.ts의 EventSearchResult로 옮기고, SearchResult 대신 그 타입을 쓴다
//
// 1. 준비 항목 완료 여부: Figma 결과 항목에 체크(완료) 표시가 있다 → actionItemStatus 추가 요청
// 2. 부모 일정 날짜: 다른 날짜 일정에 딸린 항목에 "이벤트 10월 3일"처럼 부모 일정 날짜가 보인다
//    → parentEventDate 추가 요청
// 3. 하루종일과 시간 미정: 응답에 isAllDay가 없어서 startTime이 null이면 모두 "하루종일"로 표시한다.
//    월간 캘린더(B101)는 isAllDay로 둘을 구분하므로, 검색에도 isAllDay가 필요한지 확인
// 4. 날짜 없는 일정: 서버 정렬 규칙에 "날짜 없는 일정은 하단"이 있는데 date 타입은 string이다.
//    null로 오는 경우가 있는지, 있다면 어떤 헤더로 묶을지 확인

// # 타입 영역
/** ⚠️ 가정 필드: B107 응답에 추가된다고 가정한 값 (위 1·2) */
export type AssumedSearchResultFields = {
  /** 가정(1): ACTION_ITEM의 완료 상태. 값은 v1 ActionItemStatus를 따른다. EVENT면 null */
  actionItemStatus: 'PENDING' | 'COMPLETED' | 'NEEDS_CONFIRMATION' | null;
  /** 가정(2): ACTION_ITEM이 속한 부모 일정의 날짜 'YYYY-MM-DD'. EVENT면 null */
  parentEventDate: string | null;
};

/** 검색 결과 한 건 = B107 응답 + 가정 필드 */
export type SearchResult = EventSearchResult & AssumedSearchResultFields;

// # 화면 데이터 타입 (toSearchResultGroups가 만든다)
// ## 결과 카드: Event 컴포넌트 하나
// 같은 날짜에 걸린 같은 일정의 결과(일정 + 준비 항목)를 한 카드로 묶는다
export type SearchResultCard = {
  key: string;
  eventId: number; // 상세 화면 이동에 쓴다
  date: string; // 상세 화면 이동 때 같이 넘기는 회차 날짜 (v1 occurrenceDate)
  // 서버 값 그대로 (대문자, 예: 'GREEN'). 라벨이 없으면 null
  // TODO: EventDivider가 지금은 green 고정이다. 색을 props로 받게 되면 이 값을 넘긴다
  labelColor: string | null;
  // Event에 그대로 펼쳐 넘기는 값 (<Event {...card.content} />)
  content: EventContentProps & { meta: EventMetaProps };
};

// ## 날짜 그룹: Figma Searched Body(날짜 헤더) + 그 날짜의 결과 카드
export type SearchResultGroup = {
  key: string;
  date: string; // 'YYYY-MM-DD'
  header: string; // 예: '9월 1일 화요일'
  cards: SearchResultCard[];
};

// # 컴포넌트 props
// 결과 카드를 누르면 상세 화면으로 이동할 때 쓴다. date는 v1 occurrenceDate (반복 일정의 회차)
export type SearchResultPressHandler = (eventId: number, date: string) => void;

export type SearchedBodyProps = {
  title: string; // 예: '9월 1일 화요일' (SearchResultGroup.header)
};

export type CalendarSearchProps = {
  visible: boolean;
  onClose: () => void;
  // 검색창은 닫고 나서 부른다. 이동은 화면이 정한다 (예: 일정 상세)
  onPressResult?: SearchResultPressHandler;
};
