import { useCallback, useEffect, useMemo, useState } from 'react';

import { useSearchEvents } from '@/hooks/useEventQueries';

import { toSearchResultGroups } from './searchResultGroups';
import type { SearchResult, SearchResultGroup } from './searchType';

// # 상수 영역
// 한 글자 칠 때마다 요청이 나가지 않도록 기다리는 시간 (v1과 같은 값)
const SEARCH_DEBOUNCE_DELAY = 300;
// 결과가 없을 때 쓰는 빈 배열. 렌더마다 새 배열이 생기면 groups를 매번 다시 만든다
const NO_RESULTS: SearchResult[] = [];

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

  // ## 검색 요청 (B107)
  // 빈 검색어로는 요청하지 않고, 새 결과를 받는 동안 이전 결과를 보여준다 (useSearchEvents 참고)
  const { data, isFetching, isError, isSuccess, isPlaceholderData } = useSearchEvents(keyword);

  // 검색어를 지운 뒤에는 이전 결과가 남아 있어도 보여주지 않는다
  const results = hasKeyword && data ? data.results : NO_RESULTS;
  const groups = useMemo(() => toSearchResultGroups(results), [results]);

  // 지금 검색어의 응답이 왔는데 비었을 때만 "결과 없음"을 보여준다.
  // 이전 결과를 보여주는 중(isPlaceholderData)이거나 debounce 대기 중이면 아직 모른다
  const isEmpty =
    hasKeyword && !isTyping && isSuccess && !isPlaceholderData && results.length === 0;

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
