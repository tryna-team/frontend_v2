// 검색 결과(B107) → 화면 데이터 변환. 결과 목록(SearchedBody)은 여기서 만든 그룹을 그리기만 한다
import type { EventListItemData, EventMetaProps } from '@/components/Event/EventType';

import type { SearchResult, SearchResultCard, SearchResultGroup } from './searchType';

// # 상수 영역
const WEEKDAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
// TODO(디자인 확인): 날짜 없는 일정의 헤더가 Figma에 없어 임시 문구를 쓴다
const UNDATED_HEADER = '날짜 미정';
const UNDATED_GROUP_KEY = 'undated';

// # 타입 영역
// 카드 하나로 묶기 전의 결과 모음. 같은 일정(eventId)의 결과를 모은다
type CardDraft = {
  eventId: number;
  event: SearchResult | null; // 일정 제목이 검색됐을 때만 있다
  items: SearchResult[]; // 검색된 준비/실행 항목 (받은 순서)
};

// # 함수 영역
// ## 날짜 헤더
// 'YYYY-MM-DD' → '9월 1일 화요일' (Figma Searched Body 헤더). 날짜 없는 일정이면 '날짜 미정'
// new Date('YYYY-MM-DD')는 UTC로 해석돼 요일이 밀릴 수 있어서 로컬 날짜로 만든다
// TODO(디자인 확인): 다른 해의 결과도 연도 없이 표시된다 (v1은 첫 그룹에만 연도를 붙였다)
//   검색 결과는 기간 제한 없이 지난 일정과 다음 해 일정이 섞여 와서(반복 일정은 첫 회차 날짜) 연도 구분이 필요하다.
//   Figma에는 연도가 들어간 헤더가 없어 디자인 확정 후 반영한다. 후보: 올해가 아닌 날짜에만 "2025년 12월 23일 화요일".
//   연도가 바뀔 때 연도 제목을 넣는 방식은 결과가 날짜순이 아니라(오늘과 가까운 순) 맞지 않는다
export function formatGroupHeader(dateKey: string | null): string {
  if (dateKey === null) return UNDATED_HEADER;

  const [year, month, day] = dateKey.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()];
  return `${month}월 ${day}일 ${weekday}`;
}

// ## _Meta
// 일정의 시간으로 표시 방식을 정한다 (ACTION_ITEM도 부모 일정의 시간이 온다)
function getEventMeta(result: SearchResult): EventMetaProps {
  if (result.startTime && result.endTime) {
    return { state: 'startToEnd', startTime: result.startTime, endTime: result.endTime };
  }
  if (result.startTime) {
    return { state: 'startTime', startTime: result.startTime };
  }
  // 서버는 시작 시간이 없는 일정을 하루종일로 저장한다 (시간 미정 일정은 없다)
  return { state: 'allday' };
}

// ## _List
// ⚠️ 백엔드 확인 필요(2): 준비/실행 항목 자체의 날짜가 없어서 Figma의 오른쪽 날짜(Trailing)는 표시하지 않는다.
// 응답의 date는 부모 일정 날짜라 늘 날짜 헤더와 같다
function toListItem(item: SearchResult): EventListItemData {
  return {
    id: String(item.actionItemId ?? item.eventId),
    label: item.title,
    // ⚠️ 백엔드 확인 필요(1): actionItemStatus가 오기 전까지는 항상 미완료로 보인다
    selection: item.actionItemStatus === 'COMPLETED',
  };
}

// ## 결과 카드: 일정 제목 + 그 일정에서 검색된 준비/실행 항목 (Title only / Title and List)
// 준비/실행 항목만 검색됐으면 부모 일정 제목·시간으로 카드를 만든다
// TODO(디자인 확인): Figma는 항목만 검색된 경우를 다른 날짜 일정에 딸린 카드(_Meta linked, List only)로 그렸다.
//   B107은 항목에도 부모 일정 날짜를 줘서 날짜 헤더가 곧 부모 일정 날짜이므로 연결 표시를 쓰지 않는다
function toCard({ eventId, event, items }: CardDraft): SearchResultCard {
  // 날짜·시간·라벨은 ACTION_ITEM에도 부모 일정 값이 와서 어느 결과에서 읽어도 같다
  const source = event ?? items[0];

  return {
    key: String(eventId),
    eventId,
    date: source.date,
    labelColor: source.label?.color ?? null,
    content: {
      meta: getEventMeta(source),
      title: { title: event?.title ?? source.parentEventTitle ?? '' },
      items: items.length > 0 ? items.map(toListItem) : undefined,
    },
  };
}

// 한 날짜의 결과를 일정(eventId)별 카드로 묶는다. 카드 순서는 그 일정의 결과가 처음 나온 순서
function toCards(results: SearchResult[]): SearchResultCard[] {
  const drafts = new Map<number, CardDraft>();

  for (const result of results) {
    const draft = drafts.get(result.eventId) ?? { eventId: result.eventId, event: null, items: [] };

    if (result.type === 'EVENT') {
      draft.event = result;
    } else {
      draft.items.push(result);
    }

    drafts.set(result.eventId, draft);
  }

  return [...drafts.values()].map(toCard);
}

// ## Main: 검색 결과 → 날짜 그룹 목록
// 서버는 제목이 검색된 일정을 먼저, 준비/실행 항목만 검색된 일정을 뒤에 줘서 같은 날짜가 떨어져서 다시 나올 수 있다
// (정렬 규칙은 apis/eventType.ts EventSearchResponse 참고). 같은 날짜는 헤더 하나로 묶는다
// - 그룹 순서: 그 날짜가 처음 나온 순서. 다시 정렬하지 않는다
// - 그룹 안 카드 순서: 받은 순서
// - 날짜 없는 일정: 서버 정렬처럼 맨 아래에 둔다
export function toSearchResultGroups(results: SearchResult[]): SearchResultGroup[] {
  const resultsByDate = new Map<string | null, SearchResult[]>();

  for (const result of results) {
    const dateResults = resultsByDate.get(result.date) ?? [];
    dateResults.push(result);
    resultsByDate.set(result.date, dateResults);
  }

  // Map은 넣은 순서를 지키므로 지웠다가 다시 넣어 맨 뒤로 보낸다
  const undatedResults = resultsByDate.get(null);
  if (undatedResults) {
    resultsByDate.delete(null);
    resultsByDate.set(null, undatedResults);
  }

  return [...resultsByDate].map(([date, dateResults]) => ({
    key: date ?? UNDATED_GROUP_KEY,
    date,
    header: formatGroupHeader(date),
    cards: toCards(dateResults),
  }));
}
