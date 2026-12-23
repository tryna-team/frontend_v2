import type { ActionItemStatus, EventSearchLabel, EventSearchResult } from '@/apis/eventType';
import type { EventContentProps, EventMetaProps } from '@/components/Event/EventType';

// # 백엔드 확인 필요 (검색 API: B107)
// B107 응답(apis/eventType.ts EventSearchResult)으로 연동했다. Figma 검색 결과와 맞추려면 아래 값이 더 필요하다
// (이 폴더의 "항목"은 준비/실행 항목(action item), 일정 생성 화면의 "할 일"이다)
//
// 1. 준비/실행 항목 완료 여부: Figma 결과 항목에 체크(완료) 표시가 있는데 응답에 없다.
//    ActionItems 엔티티에는 actionItemStatus가 있으니 응답에 추가를 요청한다.
//    반복 일정은 회차마다 완료 상태가 따로 있어서(ActionItemOccurrenceStates) 어느 회차 기준인지도 확인
//    → 지금은 항상 미완료로 보인다. 추가되면 아래 가정 필드를 EventSearchResult로 옮기고 SearchResult 대신 쓴다
// 2. 준비/실행 항목 날짜: ACTION_ITEM의 date·startTime·endTime은 항목이 아니라 부모 일정의 값이다.
//    Figma의 항목 오른쪽 날짜("9월 1일")와 다른 날짜 일정에 딸린 항목 카드("이벤트 10월 3일")를
//    그리려면 항목 날짜(ActionItems.displayDate)가 필요하다 → 추가 요청.
//    반복 일정의 항목은 회차마다 날짜가 달라서(회차 날짜 + offsetDays) 3의 기준 회차로 계산해 줘야 한다
//    → 지금은 항목 날짜를 숨기고, 항목만 검색된 일정도 부모 일정 카드로 보여준다
// 3. 반복 일정 날짜: date가 회차가 아니라 일정의 시작 날짜(첫 회차)라서, 오래전에 시작한 반복 일정은
//    그 시작 날짜 헤더 아래에 보이고 정렬도 그 날짜 기준이다. 오늘과 가까운 회차 날짜로 줄 수 있는지 확인
//    (상세 화면으로 갈 때 occurrenceDate로도 이 값을 넘긴다)

// # 타입 영역
/** ⚠️ 가정 필드: B107 응답에 추가를 요청한 값 (위 1). 추가되기 전까지는 오지 않는다 */
export type AssumedSearchResultFields = {
  /** ACTION_ITEM의 완료 상태. EVENT면 null */
  actionItemStatus?: ActionItemStatus | null;
};

/** 검색 결과 한 건 = B107 응답 + 가정 필드 */
export type SearchResult = EventSearchResult & AssumedSearchResultFields;

// # 화면 데이터 타입 (toSearchResultGroups가 만든다)
// ## 결과 카드: Event 컴포넌트 하나
// 한 일정의 결과(일정 + 검색된 준비/실행 항목)를 한 카드로 묶는다
export type SearchResultCard = {
  key: string;
  eventId: number; // 상세 화면 이동에 쓴다
  date: string | null; // 상세 화면 이동 때 같이 넘기는 날짜 (v1 occurrenceDate). 날짜 없는 일정이면 null
  // 서버 값 그대로 (대문자, 예: 'GREEN'). 라벨이 없으면 null
  // TODO: EventDivider가 지금은 green 고정이다. 색을 props로 받게 되면 이 값을 넘긴다
  labelColor: EventSearchLabel['color'] | null;
  // Event에 그대로 펼쳐 넘기는 값 (<Event {...card.content} />)
  content: EventContentProps & { meta: EventMetaProps };
};

// ## 날짜 그룹: Figma Searched Body(날짜 헤더) + 그 날짜의 결과 카드
export type SearchResultGroup = {
  key: string;
  date: string | null; // 'YYYY-MM-DD'. 날짜 없는 일정 묶음이면 null
  header: string; // 예: '9월 1일 화요일', '날짜 미정'
  cards: SearchResultCard[];
};

// # 컴포넌트 props
// 결과 카드를 누르면 상세 화면으로 이동할 때 쓴다. date는 v1 occurrenceDate 자리 (날짜 없는 일정이면 null)
export type SearchResultPressHandler = (eventId: number, date: string | null) => void;

export type SearchedBodyProps = {
  title: string; // 예: '9월 1일 화요일' (SearchResultGroup.header)
};

export type CalendarSearchProps = {
  visible: boolean;
  onClose: () => void;
  // 검색창은 닫고 나서 부른다. 이동은 화면이 정한다 (예: 일정 상세)
  onPressResult?: SearchResultPressHandler;
};
