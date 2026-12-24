// # 타입 영역
// 시트에 보이는 캘린더(라벨) 한 개. id는 서버 labelId 문자열, color는 hex 값 (labelColors.ts의 LABEL_COLOR_BY_KEY)
export type Label = {
  id: string;
  name: string;
  color: string;
  isVisible: boolean;
};

// 연결된 계정별 묶음 (Figma Info: iCloud, Gmail, 기타)
export type LabelGroup = {
  id: string;
  title: string;
  labels: Label[];
};

// 시트 화면. list: 목록, edit: 캘린더 편집, add: 새로운 캘린더
export type LabelSheetMode =
  { type: 'list' } | { type: 'edit'; groupId: string; labelId: string } | { type: 'add' };
