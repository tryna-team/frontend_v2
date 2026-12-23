import { useRef, useState } from 'react';
import { CalendarPlus, ChevronLeft, X } from 'lucide-react-native';

import Sheet, { type SheetHandle } from '@/components/Sheet/Sheet';
import LabelEditor from '@/features/Label/LabelEditor';
import LabelList from '@/features/Label/LabelList';
import LabelSheetToolbar from '@/features/Label/LabelSheetToolbar';
import type { Label, LabelGroup, LabelSheetMode } from '@/features/Label/LabelType';
import { DEFAULT_LABEL_COLOR } from '@/features/Label/labelColors';
import { MOCK_LABEL_GROUPS } from '@/features/Label/mockLabels';

// # 상수 영역
// 새로운 캘린더를 넣을 묶음 (Figma에 정해진 곳이 없어 기타에 넣는다)
// TODO: 새 캘린더를 넣을 묶음이 디자인에 정해지면 교체 (라벨 API 연동 시 서버 응답 기준)
const NEW_LABEL_GROUP_ID = 'etc';

const TITLES: Record<LabelSheetMode['type'], string> = {
  list: '캘린더',
  edit: '캘린더 편집',
  add: '새로운 캘린더',
};

// # 타입 영역
type LabelSheetProps = {
  onClose: () => void;
};

type Draft = Pick<Label, 'name' | 'color'>;

// # 함수 영역
function updateLabel(
  groups: LabelGroup[],
  groupId: string,
  labelId: string,
  update: (label: Label) => Label,
) {
  return groups.map((group) =>
    group.id !== groupId
      ? group
      : {
          ...group,
          labels: group.labels.map((label) => (label.id === labelId ? update(label) : label)),
        },
  );
}

function findLabel(groups: LabelGroup[], groupId: string, labelId: string) {
  return groups.find((group) => group.id === groupId)?.labels.find((label) => label.id === labelId);
}

// # Main component
// Figma HOME-00 Home/Calendar sheet: 캘린더 목록 → 편집·추가
// TODO: 삭제·순서 변경은 Figma HOME-00에 화면이 없어 넣지 않았다. 디자인이 나오면 추가
export default function LabelSheet({ onClose }: LabelSheetProps) {
  // TODO: 라벨 API 연동 (GET·POST·PATCH /api/v1/labels). 지금은 예시 데이터라 시트를 닫았다 열면 바꾼 내용이 처음으로 돌아간다
  const [groups, setGroups] = useState(MOCK_LABEL_GROUPS);
  const [mode, setMode] = useState<LabelSheetMode>({ type: 'list' });
  const [draft, setDraft] = useState<Draft>({ name: '', color: DEFAULT_LABEL_COLOR });
  // Toolbar의 X는 Sheet 밖에서 만든 버튼이라, Sheet의 닫기 애니메이션을 ref로 부른다
  const sheetRef = useRef<SheetHandle>(null);

  const goToList = () => setMode({ type: 'list' });

  const openEdit = (groupId: string, labelId: string) => {
    const label = findLabel(groups, groupId, labelId);
    if (!label) return;

    setDraft({ name: label.name, color: label.color });
    setMode({ type: 'edit', groupId, labelId });
  };

  const openAdd = () => {
    setDraft({ name: '', color: DEFAULT_LABEL_COLOR });
    setMode({ type: 'add' });
  };

  // TODO: 보이기(체크) 상태를 캘린더 화면 일정 표시에 반영
  const toggleVisible = (groupId: string, labelId: string) => {
    setGroups((prev) =>
      updateLabel(prev, groupId, labelId, (label) => ({ ...label, isVisible: !label.isVisible })),
    );
  };

  const save = () => {
    const name = draft.name.trim();
    // 이름이 없으면 저장하지 않는다
    // TODO: 이름이 비었을 때 안내 문구 또는 저장 버튼 비활성 디자인이 정해지면 적용
    if (!name) return;

    // TODO: 같은 이름 검사. 서버는 대소문자를 무시하고 같은 이름이면 409(B108_LABEL_CREATE_409·UPDATE_409)를 준다

    if (mode.type === 'edit') {
      setGroups((prev) =>
        updateLabel(prev, mode.groupId, mode.labelId, (label) => ({
          ...label,
          name,
          color: draft.color,
        })),
      );
    }

    if (mode.type === 'add') {
      const newLabel: Label = {
        id: `new-${Date.now()}`,
        name,
        color: draft.color,
        isVisible: true,
      };
      setGroups((prev) =>
        prev.map((group) =>
          group.id === NEW_LABEL_GROUP_ID
            ? { ...group, labels: [...group.labels, newLabel] }
            : group,
        ),
      );
    }

    goToList();
  };

  const toolbar =
    mode.type === 'list' ? (
      <LabelSheetToolbar
        title={TITLES.list}
        leading={{
          icon: X,
          onPress: () => sheetRef.current?.close(),
          accessibilityLabel: '시트 닫기',
        }}
        trailing={{ icon: CalendarPlus, onPress: openAdd, accessibilityLabel: '새로운 캘린더' }}
      />
    ) : (
      <LabelSheetToolbar
        title={TITLES[mode.type]}
        // TODO: 편집 중 뒤로가면 확인 없이 입력 내용이 사라진다. 확인 창 디자인이 정해지면 추가
        leading={{ icon: ChevronLeft, onPress: goToList, accessibilityLabel: '캘린더 목록으로' }}
      />
    );

  return (
    <Sheet ref={sheetRef} onClose={onClose} toolbar={toolbar}>
      {mode.type === 'list' ? (
        <LabelList groups={groups} onToggleVisible={toggleVisible} onPressInfo={openEdit} />
      ) : (
        <LabelEditor
          name={draft.name}
          color={draft.color}
          placeholder="캘린더 이름"
          onChangeName={(name) => setDraft((prev) => ({ ...prev, name }))}
          onChangeColor={(color) => setDraft((prev) => ({ ...prev, color }))}
          onSave={save}
        />
      )}
    </Sheet>
  );
}
