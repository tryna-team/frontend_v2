import type { LabelColorKey } from '@/apis/labelType';
import { colors, palette } from '@/theme/colors';

// # 상수 영역
// 서버 라벨 색(6가지) → 화면 색. Figma Colors 첫 줄 순서와 같다
// Figma 첫 줄 맨 앞의 회색(grey 700)은 서버에 없는 색이라 고를 수 없게 뺐다
// TODO: 서버가 회색(또는 hex 색)을 받게 되면 다시 추가
export const LABEL_COLOR_BY_KEY: Record<LabelColorKey, string> = {
  GREEN: colors.calendar.green.soft,
  BLUE: colors.calendar.blue.soft,
  APRICOT: palette.apricot[200], // TODO: colors.calendar에 apricot이 생기면 교체
  PINK: colors.calendar.pink.soft,
  YELLOW: colors.calendar.yellow.soft,
  PURPLE: colors.calendar.purple.soft,
};

// 편집 화면에서 고를 수 있는 색 (왼쪽부터)
export const LABEL_COLORS = Object.values(LABEL_COLOR_BY_KEY);

// 새로운 캘린더의 처음 색 (Figma 새로운 캘린더 화면)
export const DEFAULT_LABEL_COLOR = LABEL_COLOR_BY_KEY.APRICOT;

// # 함수 영역
// 화면 색(hex) → 서버 색. 목록에 없는 색이면 기본 색(APRICOT)
export function toLabelColorKey(color: string): LabelColorKey {
  const entry = Object.entries(LABEL_COLOR_BY_KEY).find(([, hex]) => hex === color);
  return (entry?.[0] as LabelColorKey | undefined) ?? 'APRICOT';
}
