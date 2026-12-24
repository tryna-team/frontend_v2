import { useRef, useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, View } from 'react-native';
import { CalendarPlus, ChevronLeft, X } from 'lucide-react-native';

import Sheet, { type SheetHandle } from '@/components/Sheet/Sheet';
import LabelEditor from '@/features/Label/LabelEditor';
import LabelList from '@/features/Label/LabelList';
import LabelSheetToolbar from '@/features/Label/LabelSheetToolbar';
import type { Label, LabelGroup, LabelSheetMode } from '@/features/Label/LabelType';
import { DEFAULT_LABEL_COLOR, toLabelColorKey } from '@/features/Label/labelColors';
import { toLabelGroups } from '@/features/Label/toLabelGroups';
import { useCreateLabel, useLabels, useUpdateLabel } from '@/hooks/useLabelQueries';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

// # 상수 영역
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
function findLabel(groups: LabelGroup[], groupId: string, labelId: string) {
  return groups.find((group) => group.id === groupId)?.labels.find((label) => label.id === labelId);
}

// # Main component
// Figma HOME-00 Home/Calendar sheet: 캘린더 목록 → 편집·추가
// TODO: 삭제·순서 변경은 Figma HOME-00에 화면이 없어 넣지 않았다. 디자인이 나오면 추가
export default function LabelSheet({ onClose }: LabelSheetProps) {
  const { data, isPending, isError, refetch } = useLabels();
  const { mutate: createLabel } = useCreateLabel();
  const { mutate: updateLabel } = useUpdateLabel();
  const groups = toLabelGroups(data?.labels ?? []);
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

  // 보이기(체크) 상태는 월간 캘린더 일정 표시에 반영된다 (features/Calendar/useCalendarLabels)
  // TODO: 데일리 화면·검색 결과의 일정 표시에도 반영
  const toggleVisible = (groupId: string, labelId: string) => {
    const label = findLabel(groups, groupId, labelId);
    if (!label) return;

    updateLabel({ labelId: Number(labelId), request: { isVisible: !label.isVisible } });
  };

  const save = () => {
    const name = draft.name.trim();
    // 이름이 없으면 저장하지 않는다
    // TODO: 이름이 비었을 때 안내 문구 또는 저장 버튼 비활성 디자인이 정해지면 적용
    if (!name) return;

    const color = toLabelColorKey(draft.color);
    // 저장이 끝나면 목록으로 돌아간다. 실패하면 편집 화면에 남는다 (같은 이름은 대소문자 무시하고 서버가 409)
    // TODO: 실패 안내 디자인이 정해지면 적용
    const options = { onSuccess: goToList };

    if (mode.type === 'edit') {
      updateLabel({ labelId: Number(mode.labelId), request: { name, color } }, options);
    }

    if (mode.type === 'add') {
      createLabel({ name, color }, options);
    }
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
      {mode.type === 'list' && isPending ? (
        <ActivityIndicator style={styles.status} />
      ) : mode.type === 'list' && isError ? (
        // TODO: 디자인 확정 후 조회 오류 UI 교체
        <View style={styles.status}>
          <Text style={styles.statusText}>캘린더를 불러오지 못했어요.</Text>
          <Button title="다시 시도" onPress={() => void refetch()} />
        </View>
      ) : mode.type === 'list' ? (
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

// # 스타일 영역
const styles = StyleSheet.create({
  status: {
    paddingTop: 28,
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    ...typography.default.body.medium,
    color: colors.text.additional,
  },
});
