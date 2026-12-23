import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getEventDetail, searchEvents } from '@/apis/event';
import type { EventSearchResponse } from '@/apis/eventType';
import { queryKeys } from '@/apis/queryKeys';

// # 상수 영역
// 빈 검색어의 결과. 서버에는 묻지 않는다 (빈 검색어면 서버가 400을 준다)
const EMPTY_SEARCH_RESPONSE: EventSearchResponse = { keyword: '', results: [] };

// # 일정 상세 조회 (B104)
export function useEventDetail(eventId: number | null) {
  return useQuery({
    queryKey: queryKeys.events.detail(eventId ?? 0),
    queryFn: () => getEventDetail(eventId!),
    enabled: eventId !== null && eventId > 0,
  });
}

// # 일정 키워드 검색 (B107)
// keyword: 앞뒤 공백을 지운 검색어. 빈 문자열이면 요청하지 않는다
export function useSearchEvents(keyword: string) {
  const hasKeyword = keyword !== '';

  return useQuery({
    queryKey: queryKeys.events.search(keyword),
    // 검색어가 바뀌면 이전 검색어의 요청은 signal로 취소된다
    queryFn: ({ signal }) => searchEvents(keyword, signal),
    enabled: hasKeyword,
    // 새 검색어의 결과를 받는 동안 이전 결과를 그대로 보여준다 (이어서 칠 때 목록이 깜빡이지 않게)
    placeholderData: keepPreviousData,
    // 빈 검색어도 빈 결과를 데이터로 갖게 한다. keepPreviousData는 마지막으로 데이터가 있던 검색어의
    // 결과를 꺼내므로, 이게 없으면 검색어를 지웠다가(검색창을 닫았다가) 새로 칠 때 지우기 전 결과가 잠깐 보인다
    initialData: hasKeyword ? undefined : EMPTY_SEARCH_RESPONSE,
    // 일정 생성·수정·삭제 뒤에는 calendars만 무효화된다. 같은 검색어를 다시 검색하면
    // 저장된 결과를 먼저 보여주고 서버에 다시 묻는다
    staleTime: 0,
  });
}
