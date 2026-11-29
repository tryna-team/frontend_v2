// 검색 결과(B107) → 화면 데이터 변환. 결과 목록(SearchedBody)은 여기서 만든 그룹을 그리기만 한다
import type { EventListItemData, EventMetaProps } from '@/components/Event/EventType';

import type { SearchResult, SearchResultCard, SearchResultGroup } from './searchType';

// # 상수 영역
const WEEKDAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

// # 타입 영역
// 카드 하나로 묶기 전의 결과 모음. 같은 날짜 안에서 eventId별로 모은다
type CardDraft = {
  eventId: number;
  event: SearchResult | null; // 일정 자체가 검색됐을 때만 있다
  items: SearchResult[]; // 검색된 준비 항목 (받은 순서)
};

// # 함수 영역
// ## 날짜 표시
// 'YYYY-MM-DD' → '9월 1일'. 항목 Trailing 날짜와 연결 일정 날짜에 쓴다
export function formatMonthDay(dateKey: string): string {
  const [, month, day] = dateKey.split('-').map(Number);
  return `${month}월 ${day}일`;
}

// 'YYYY-MM-DD' → '9월 1일 화요일' (Figma Searched Body 헤더)
// new Date('YYYY-MM-DD')는 UTC로 해석돼 요일이 밀릴 수 있어서 로컬 날짜로 만든다
// TODO(디자인 확인): 다른 해의 결과도 연도 없이 표시된다 (v1은 첫 그룹에만 연도를 붙였다)
export function formatGroupHeader(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()];
  return `${month}월 ${day}일 ${weekday}`;
}

// ## _Meta
// 일정이 검색된 카드: 시간으로 표시 방식을 정한다
function getEventMeta(event: SearchResult): EventMetaProps {
  if (event.startTime && event.endTime) {
    return { state: 'startToEnd', startTime: event.startTime, endTime: event.endTime };
  }
  if (event.startTime) {
    return { state: 'startTime', startTime: event.startTime };
  }
  // ⚠️ 백엔드 확인 필요(3): isAllDay가 없어서 시간 미정 일정도 하루종일로 표시된다
  return { state: 'allday' };
}

// 준비 항목만 검색된 카드: 부모 일정 제목과 날짜를 보여준다 (Figma _Meta linked)
// Figma 예시 "이벤트\n10월 3일"의 "이벤트"를 부모 일정 제목 자리로 봤다
// TODO(디자인 확인): 고정 문구 "이벤트"라면 parentEventTitle 대신 그 문구를 쓴다
function getLinkedMeta(item: SearchResult): EventMetaProps {
  const title = item.parentEventTitle ?? '';

  // ⚠️ 백엔드 확인 필요(2): parentEventDate가 추가되지 않으면 날짜 없이 제목만 보인다
  if (!item.parentEventDate) {
    return { state: 'linked', linkedLabel: title };
  }

  return { state: 'linked', linkedLabel: `${title}\n${formatMonthDay(item.parentEventDate)}` };
}

// ## _List
// Figma: 일정 제목이 있는 카드의 항목만 오른쪽에 날짜를 표시한다 (연결 일정 카드는 날짜 없음)
function toListItem(item: SearchResult, showDate: boolean): EventListItemData {
  return {
    id: String(item.actionItemId ?? item.eventId),
    label: item.title,
    // ⚠️ 백엔드 확인 필요(1): actionItemStatus가 추가되지 않으면 항상 미완료로 보인다
    selection: item.actionItemStatus === 'COMPLETED',
    date: showDate ? formatMonthDay(item.date) : undefined,
  };
}

// ## 결과 카드
function toCard(date: string, { eventId, event, items }: CardDraft): SearchResultCard {
  const base = {
    key: `${date}-${eventId}`,
    eventId,
    date,
    labelColor: event?.label?.color ?? items[0]?.label?.color ?? null,
  };

  // 일정이 검색됨: Title only 또는 Title and List
  if (event) {
    return {
      ...base,
      content: {
        meta: getEventMeta(event),
        title: { title: event.title },
        items: items.length > 0 ? items.map((item) => toListItem(item, true)) : undefined,
      },
    };
  }

  // 준비 항목만 검색됨: List only
  // TODO(디자인 확인): 부모 일정이 같은 날짜인데 일정 제목은 검색되지 않은 경우도 연결 일정으로 표시된다
  return {
    ...base,
    content: {
      meta: getLinkedMeta(items[0]),
      items: items.map((item) => toListItem(item, false)),
    },
  };
}

// 한 날짜의 결과를 eventId별 카드로 묶는다. 카드 순서는 그 일정의 결과가 처음 나온 순서
function toCards(date: string, results: SearchResult[]): SearchResultCard[] {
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

  return [...drafts.values()].map((draft) => toCard(date, draft));
}

// ## Main: 검색 결과 → 날짜 그룹 목록
// ⚠️ 정렬은 서버가 한다 (오늘 기준 가까운 날짜 순 → 같은 날짜면 시작 시간 순).
// 다시 정렬하지 않고, 받은 순서에서 연속된 같은 날짜만 묶는다 (v1과 같은 방식)
export function toSearchResultGroups(results: SearchResult[]): SearchResultGroup[] {
  const dateRuns: { date: string; results: SearchResult[] }[] = [];

  for (const result of results) {
    const lastRun = dateRuns[dateRuns.length - 1];

    if (lastRun && lastRun.date === result.date) {
      lastRun.results.push(result);
    } else {
      dateRuns.push({ date: result.date, results: [result] });
    }
  }

  return dateRuns.map(({ date, results: dateResults }, index) => ({
    // 같은 날짜가 떨어져서 다시 나와도 키가 겹치지 않게 순번을 붙인다
    key: `${date}-${index}`,
    date,
    header: formatGroupHeader(date),
    cards: toCards(date, dateResults),
  }));
}
