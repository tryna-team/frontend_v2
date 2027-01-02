import type { LabelColorKey } from '@/apis/labelType';
import { colors, palette } from '@/theme/colors';
import type { EventBlockColor } from '../CalendarType';

// # 타입 영역
// 일정 색 토큰(colors.calendar) 중 블록이 쓰는 값
type CalendarColor = Record<'container' | 'onContainer' | 'onContainerSub', string>;

// # 상수 영역
// TODO: colors.calendar에 apricot이 없어 다른 색과 같은 palette 단계로 맞췄다. 토큰이 생기면 교체
const APRICOT: CalendarColor = {
  container: palette.apricot[50],
  onContainer: palette.apricot[800],
  onContainerSub: palette.apricot[700],
};

// # 함수 영역
// ## 일정 색 토큰 하나 → 블록 색 묶음
function toEventBlockColor(color: CalendarColor): EventBlockColor {
  return {
    background: color.container,
    title: color.onContainer,
    time: color.onContainerSub,
    icon: color.onContainer,
  };
}

// # 색 표
// 서버 라벨 색(6가지) → 일정 블록 색. 라벨 시트의 색(features/Label/labelColors, soft)과는 따로 둔다
export const EVENT_BLOCK_COLOR_BY_KEY: Record<LabelColorKey, EventBlockColor> = {
  GREEN: toEventBlockColor(colors.calendar.green),
  BLUE: toEventBlockColor(colors.calendar.blue),
  APRICOT: toEventBlockColor(APRICOT),
  PINK: toEventBlockColor(colors.calendar.pink),
  YELLOW: toEventBlockColor(colors.calendar.yellow),
  PURPLE: toEventBlockColor(colors.calendar.purple),
};

// 라벨이 없거나 라벨 목록에서 찾지 못한 일정의 색. 라벨 목록을 불러오기 전과 실패했을 때도 모든 일정이 이 색이다
export const DEFAULT_EVENT_BLOCK_COLOR = EVENT_BLOCK_COLOR_BY_KEY.GREEN;
