import { useRef } from 'react';
import { X } from 'lucide-react-native';

import Sheet, { type SheetHandle } from '@/components/Sheet/Sheet';
import LabelSheetToolbar from '@/features/Label/LabelSheetToolbar';
import ProfileContent from '@/features/Profile/ProfileContent';
import type { ProfileAction } from '@/features/Profile/ProfileType';

// # 타입 영역
type SettingSheetProps = {
  onClose: () => void;
  // 항목을 누르면 부른다. 화면 이동은 route에서 한다
  onPressAction?: (action: ProfileAction) => void;
};

// # Main component
// Figma Profile Signouted: Toolbar의 사람 아이콘으로 여는 프로필(설정) 시트
export default function SettingSheet({ onClose, onPressAction }: SettingSheetProps) {
  // Toolbar의 X는 Sheet 밖에서 만든 버튼이라, Sheet의 닫기 애니메이션을 ref로 부른다
  const sheetRef = useRef<SheetHandle>(null);

  // 시트는 Modal이라 이동한 화면을 덮는다. 시트를 먼저 닫고 이동한다
  const pressAction = (action: ProfileAction) => {
    onClose();
    onPressAction?.(action);
  };

  return (
    <Sheet
      ref={sheetRef}
      onClose={onClose}
      toolbar={
        <LabelSheetToolbar
          title="프로필"
          leading={{
            icon: X,
            onPress: () => sheetRef.current?.close(),
            accessibilityLabel: '시트 닫기',
          }}
        />
      }
    >
      <ProfileContent onPressAction={pressAction} />
    </Sheet>
  );
}
