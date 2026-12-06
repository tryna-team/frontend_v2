import { palette } from '@/theme/colors';

// # 상수 영역
// Figma Colors 첫 줄의 기본 색 (왼쪽부터). 목록의 원 색과 같다
export const LABEL_COLORS = [
  palette.grey[700],
  palette.green[200],
  palette.blue[200],
  palette.apricot[200],
  palette.pink[200],
  palette.yellow[200],
  palette.purple[200],
] as const;

// 새로운 캘린더의 처음 색 (Figma 새로운 캘린더 화면)
export const DEFAULT_LABEL_COLOR = palette.apricot[200];
