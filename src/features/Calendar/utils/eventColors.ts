import type { LabelColorKey } from '@/apis/labelType';
import { palette } from '@/theme/colors';
import type { EventBlockColor } from '../CalendarType';

// # 상수 영역
// 일정 블록의 부분마다 쓰는 palette 단계. Figma 초록 블록(기본색)의 단계다
// 초록 외의 색도 같은 단계를 쓴다고 가정했다 (다른 색 블록은 Figma에서 아직 확인하지 못함)
// TODO: 라벨 색 토큰 값이 최신이 아니다 (colors.ts는 2026-10-17 이후 갱신되지 않음).
//       최신 토큰을 받으면 이 파일만 바꾼다. palette 값만 바뀌면 고칠 곳이 없고,
//       색마다 단계가 다르면 EVENT_BLOCK_COLOR_BY_KEY의 그 색 줄을, 일정 색 전용 토큰이 생기면 표의 값을 그 토큰으로 바꾼다
const EVENT_COLOR_TONES = {
  background: 50,
  title: 800,
  time: 700,
  icon: 800,
} as const satisfies Record<keyof EventBlockColor, number>;

// # 타입 영역
// 색 하나의 palette 단계 묶음 중 블록이 쓰는 단계 (예: palette.green)
type ColorScale = Record<(typeof EVENT_COLOR_TONES)[keyof EventBlockColor], string>;

// # 함수 영역
// ## palette 색 하나 → 블록 색 묶음
function toEventBlockColor(scale: ColorScale): EventBlockColor {
  return {
    background: scale[EVENT_COLOR_TONES.background],
    title: scale[EVENT_COLOR_TONES.title],
    time: scale[EVENT_COLOR_TONES.time],
    icon: scale[EVENT_COLOR_TONES.icon],
  };
}

// # 색 표
// 서버 라벨 색(6가지) → 일정 블록 색. 라벨 시트의 색(features/Label/labelColors, 200 단계)과는 따로 둔다
export const EVENT_BLOCK_COLOR_BY_KEY: Record<LabelColorKey, EventBlockColor> = {
  GREEN: toEventBlockColor(palette.green),
  BLUE: toEventBlockColor(palette.blue),
  APRICOT: toEventBlockColor(palette.apricot),
  PINK: toEventBlockColor(palette.pink),
  YELLOW: toEventBlockColor(palette.yellow),
  PURPLE: toEventBlockColor(palette.purple),
};

// 라벨이 없거나 라벨 목록에서 찾지 못한 일정의 색. 라벨 목록을 불러오기 전과 실패했을 때도 모든 일정이 이 색이다
export const DEFAULT_EVENT_BLOCK_COLOR = EVENT_BLOCK_COLOR_BY_KEY.GREEN;
