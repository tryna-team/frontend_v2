import type { LabelResponse } from '@/apis/labelType';
import { useLabels } from '@/hooks/useLabelQueries';
import type { CalendarLabels } from './CalendarType';
import { EVENT_BLOCK_COLOR_BY_KEY } from './utils/eventColors';

// # 상수 영역
// 라벨 목록을 불러오기 전이거나 불러오지 못했을 때. 모든 일정을 기본 색으로, 숨김 없이 그린다 (라벨을 반영하기 전과 같은 화면)
const NO_LABELS: CalendarLabels = {
  colorByLabelId: new Map(),
  hiddenLabelIds: new Set(),
};

// # 함수 영역
// ## 라벨 목록(B108) → 캘린더에 반영할 라벨 설정
// 공휴일 가상 라벨(labelId -1)도 목록에 있어 색을 찾을 수 있다. 숨길 수 없는 라벨이라 서버가 항상 isVisible true로 준다
function toCalendarLabels(labels: LabelResponse[]): CalendarLabels {
  return {
    colorByLabelId: new Map(
      labels.map((label) => [label.labelId, EVENT_BLOCK_COLOR_BY_KEY[label.color]]),
    ),
    hiddenLabelIds: new Set(
      labels.filter((label) => !label.isVisible).map((label) => label.labelId),
    ),
  };
}

// # Main hook
// 월간 캘린더에 반영할 라벨 색과 숨긴 라벨, 라벨 목록 조회 상태. 라벨 시트와 같은 라벨 목록 Query를 쓴다.
// 라벨 시트에서 색·보이기를 바꾸면 그 Query를 다시 받으므로(useLabelQueries) 캘린더에도 바로 반영된다.
// labels는 React Compiler가 라벨 목록이 바뀔 때만 다시 만들어서, 그 밖에는 같은 값이다 (월 목록의 달이 다시 그려지지 않게)
// 조회에 실패하면 화면이 조회 오류 안내를 띄운다. 숨긴 라벨을 모르는 동안 그 라벨의 일정도 보이기 때문이다
export function useCalendarLabels() {
  const { data, isError, isFetching, refetch } = useLabels();
  const labels: CalendarLabels = data ? toCalendarLabels(data.labels) : NO_LABELS;

  return { labels, isError, isFetching, refetch };
}
