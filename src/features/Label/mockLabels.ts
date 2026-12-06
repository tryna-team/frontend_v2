import type { LabelGroup } from './LabelType';
import { LABEL_COLORS } from './labelColors';

// # 상수 영역
// TODO: 라벨 API 연동 시 서버 목록으로 교체
export const MOCK_LABEL_GROUPS: LabelGroup[] = [
  {
    id: 'icloud',
    title: 'iCloud',
    labels: LABEL_COLORS.map((color, index) => ({
      id: `icloud-${index}`,
      name: ['개인', '운동', '공부', '회사', '가족', '여행', '기념일'][index],
      color,
      isVisible: index === 3,
    })),
  },
  {
    id: 'gmail',
    title: 'Gmail',
    labels: [{ id: 'gmail-0', name: 'Gmail', color: LABEL_COLORS[0], isVisible: false }],
  },
  {
    id: 'etc',
    title: '기타',
    labels: [{ id: 'etc-0', name: '기타', color: LABEL_COLORS[0], isVisible: false }],
  },
];
