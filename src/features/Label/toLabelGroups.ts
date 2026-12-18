import type { LabelKind, LabelResponse } from '@/apis/labelType';
import { LABEL_COLOR_BY_KEY } from './labelColors';
import type { LabelGroup } from './LabelType';

// # 상수 영역
// 시트에 보여줄 묶음과 순서. Figma는 계정별(iCloud·Gmail·기타)인데 서버 응답에는 계정 이름이 없어서 라벨 종류로 묶는다
// SYSTEM(대한민국 공휴일)은 서버에만 있는 가상 라벨이라 수정·숨기기가 안 돼서 시트에서 뺀다
// TODO: 외부 캘린더 계정 이름이 응답에 생기면 계정별 묶음으로 교체
const GROUPS: { kind: LabelKind; title: string }[] = [
  { kind: 'USER', title: '내 캘린더' },
  { kind: 'EXTERNAL_CALENDAR', title: '연결된 캘린더' },
];

// # 함수 영역
// 서버 라벨 목록 → 시트 묶음. 빈 묶음은 그리지 않는다
export function toLabelGroups(labels: LabelResponse[]): LabelGroup[] {
  const sorted = [...labels].sort((a, b) => a.sortOrder - b.sortOrder);

  return GROUPS.map(({ kind, title }) => ({
    id: kind,
    title,
    labels: sorted
      .filter((label) => label.labelType === kind)
      .map((label) => ({
        id: String(label.labelId),
        name: label.name,
        color: LABEL_COLOR_BY_KEY[label.color],
        isVisible: label.isVisible,
      })),
  })).filter((group) => group.labels.length > 0);
}
