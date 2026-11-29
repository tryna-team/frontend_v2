import { useCallback, useEffect, useMemo, useState } from 'react';

import { searchMockResults } from './mockSearchData';
import { toSearchResultGroups } from './searchResultGroups';
import type { SearchResult, SearchResultGroup } from './searchType';

// # 상수 영역
// 한 글자 칠 때마다 요청이 나가지 않도록 기다리는 시간 (v1과 같은 값)
const SEARCH_DEBOUNCE_DELAY = 300;

// # 타입 영역
export type EventSearchState = {
  query: string; // 입력창에 보이는 값
  keyword: string; // 실제로 검색한 값 (debounce 후 앞뒤 공백 제거)
  hasKeyword: boolean;
  isTyping: boolean; // 입력은 바뀌었는데 debounce 대기 중이라 결과가 아직 이전 검색어 기준
  results: SearchResult[]; // 서버가 준 순서 그대로. 다시 정렬하지 않는다
  groups: SearchResultGroup[]; // 화면에 그릴 날짜 그룹 (results를 변환한 값)
  isFetching: boolean;
  isError: boolean;
  isEmpty: boolean; // 검색이 끝났는데 결과가 없음 → "결과 없음" 표시용
  setQuery: (text: string) => void;
  reset: () => void; // 검색창을 닫을 때 입력과 결과를 비운다
};

// # Main Hook
// v1 SearchOverlay의 검색 상태 처리를 옮겼다. 화면은 이 훅이 준 값만 그린다
export default function useEventSearch(): EventSearchState {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // 서버는 앞뒤 공백을 지운 뒤 빈 문자열이면 400(B107_EVENT_SEARCH_400)을 주므로 같은 기준으로 자른다
  const keyword = debouncedQuery.trim();
  const hasKeyword = keyword !== '';
  const isTyping = query.trim() !== keyword;

  // ## debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, SEARCH_DEBOUNCE_DELAY);

    return () => clearTimeout(timer);
  }, [query]);

  // ## 검색 결과
  // TODO(B107 연동): 아래 더미 검색을 실제 요청으로 바꾼다. v1에서 지키던 규칙:
  //   - 빈 검색어(hasKeyword false)로는 요청하지 않는다
  //   - 검색어가 바뀌면 이전 요청은 AbortController로 취소한다 (늦게 온 이전 응답이 덮어쓰지 않게)
  //   - 새 결과를 받는 동안 이전 결과를 그대로 보여준다 (이어서 칠 때 목록이 깜빡이지 않게)
  //   - 응답은 ApiResponse<EventSearchResponse>로 오고, data.results를 그대로 쓴다
  //   - 가정 필드(searchType.ts)가 확정되면 EventSearchResult에 옮기고 SearchResult 대신 쓴다
  const results = useMemo(
    () => (hasKeyword ? searchMockResults(keyword) : []),
    [hasKeyword, keyword],
  );
  const groups = useMemo(() => toSearchResultGroups(results), [results]);
  // TODO(B107 연동): 요청 상태로 바꾼다. 더미 검색은 바로 끝나서 항상 false
  const isFetching = false;
  const isError = false;

  // 요청이 끝났고 결과가 비었을 때만 "결과 없음"을 보여준다 (타이핑 중 깜빡임 방지)
  const isEmpty = hasKeyword && !isTyping && !isFetching && !isError && results.length === 0;

  const reset = useCallback(() => {
    setQuery('');
    setDebouncedQuery('');
  }, []);

  return {
    query,
    keyword,
    hasKeyword,
    isTyping,
    results,
    groups,
    isFetching,
    isError,
    isEmpty,
    setQuery,
    reset,
  };
}
