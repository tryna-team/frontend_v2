// ⚠️ 임시 더미 검색 결과: 검색 API(B107) 연동 전까지 화면 확인에 쓴다. API 연동 후 삭제한다
import type { EventSearchLabel } from '@/apis/types';

import type { SearchResult } from './searchType';

// # 상수 영역
const GREEN_LABEL: EventSearchLabel = { labelId: 1, name: '기본', color: 'GREEN' };

// # 함수 영역
// ## 더미 결과 한 건. 넘기지 않은 값은 '라벨 있는 일정' 기본값으로 채운다
// actionItemStatus·parentEventDate는 백엔드에 추가를 요청한 가정 필드다 (searchType.ts 참고)
function createResult(
  values: Pick<SearchResult, 'eventId' | 'title' | 'date'> & Partial<SearchResult>,
): SearchResult {
  return {
    type: 'EVENT',
    actionItemId: null,
    label: GREEN_LABEL,
    parentEventTitle: null,
    startTime: null,
    endTime: null,
    location: null,
    actionItemStatus: null,
    parentEventDate: null,
    ...values,
  };
}

// ## 준비 항목 결과 한 건
function createActionItem(
  values: Pick<
    SearchResult,
    'eventId' | 'actionItemId' | 'title' | 'date' | 'parentEventTitle' | 'parentEventDate'
  > &
    Partial<SearchResult>,
): SearchResult {
  return createResult({ type: 'ACTION_ITEM', actionItemStatus: 'PENDING', ...values });
}

// # 더미 결과 (Figma Home/Montly Searched 화면 구성)
// 서버가 정렬해서 주는 순서(날짜 가까운 순 → 시작 시간 순)대로 둔다
const MOCK_SEARCH_RESULTS: SearchResult[] = [
  // ## 9월 1일: 시작~종료 시간이 있는 일정 + 그 일정의 준비 항목 2개 (완료 1, 미완료 1)
  createResult({
    eventId: 101,
    title: '팀플 회의',
    date: '2026-09-01',
    startTime: '05:00',
    endTime: '11:00',
  }),
  createActionItem({
    eventId: 101,
    actionItemId: 1001,
    title: '팀플 자료 출력',
    date: '2026-09-01',
    parentEventTitle: '팀플 회의',
    parentEventDate: '2026-09-01',
    actionItemStatus: 'COMPLETED',
  }),
  createActionItem({
    eventId: 101,
    actionItemId: 1002,
    title: '팀플 발표 연습',
    date: '2026-09-01',
    parentEventTitle: '팀플 회의',
    parentEventDate: '2026-09-01',
  }),

  // ## 10월 1일: 10월 3일 일정에 딸린 준비 항목만 걸린 경우 (Figma _Meta linked)
  createActionItem({
    eventId: 102,
    actionItemId: 1003,
    title: '팀플 선물 준비',
    date: '2026-10-01',
    parentEventTitle: '팀플 뒤풀이',
    parentEventDate: '2026-10-03',
  }),
  createActionItem({
    eventId: 102,
    actionItemId: 1004,
    title: '팀플 케이크 예약',
    date: '2026-10-01',
    parentEventTitle: '팀플 뒤풀이',
    parentEventDate: '2026-10-03',
  }),
  createActionItem({
    eventId: 102,
    actionItemId: 1005,
    title: '팀플 장소 확인',
    date: '2026-10-01',
    parentEventTitle: '팀플 뒤풀이',
    parentEventDate: '2026-10-03',
  }),

  // ## 10월 3일: 하루종일 일정, 시작 시간만 있는 일정, 시작~종료 시간이 있는 라벨 없는 일정
  createResult({ eventId: 102, title: '팀플 뒤풀이', date: '2026-10-03' }),
  createResult({ eventId: 103, title: '팀플 회고', date: '2026-10-03', startTime: '05:00' }),
  createResult({
    eventId: 104,
    title: '팀플 정산',
    date: '2026-10-03',
    startTime: '05:00',
    endTime: '11:00',
    label: null,
  }),
];

// ## 서버 검색 흉내: 제목에 검색어가 들어간 결과만 받은 순서대로 돌려준다
export function searchMockResults(keyword: string): SearchResult[] {
  return MOCK_SEARCH_RESULTS.filter((result) => result.title.includes(keyword));
}
