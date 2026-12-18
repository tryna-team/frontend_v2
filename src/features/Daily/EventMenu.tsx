import { Copy, Trash2 } from 'lucide-react-native';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import Menu from '@/components/Menu/Menu';
import type { MenuItemData } from '@/components/Menu/MenuType';
import type { EventDetailResponse, EventScope } from '@/apis/eventType';
import { tempDesignValues } from '@/theme/tempDesignValues';

// # 타입 영역
type EventMenuProps = {
  // 메뉴를 띄울 일정. null이면 닫힌 상태
  event: EventDetailResponse | null;
  // 길게 누른 위치(화면 기준 y). 메뉴를 이 높이에 띄운다
  anchorY: number;
  onDelete: (scope: EventScope) => void;
  onCopy: () => void;
  onClose: () => void;
};

// # 상수 영역
const { eventMenu } = tempDesignValues;

// # Main component
// Figma Home/Weekly Menu. 일정을 길게 누르면 그 자리에 띄우고, 바깥을 누르면 닫는다.
// 반복 일정이면 삭제 범위(이 이벤트만 / 이후 모든 이벤트)를 나눠서 보여준다
export default function EventMenu({ event, anchorY, onDelete, onCopy, onClose }: EventMenuProps) {
  const { height } = useWindowDimensions();

  if (!event) return null;

  const run = (action: () => void) => () => {
    onClose();
    action();
  };

  const deleteItems: MenuItemData[] = event.isRecurring
    ? [
        {
          id: 'delete-single',
          icon: Trash2,
          content: '이 이벤트만 삭제',
          status: 'destructive',
          onPress: run(() => onDelete('SINGLE')),
        },
        {
          id: 'delete-future',
          icon: Trash2,
          content: '이후 모든 이벤트 삭제',
          status: 'destructive',
          onPress: run(() => onDelete('THIS_AND_FUTURE')),
        },
      ]
    : [
        {
          id: 'delete',
          icon: Trash2,
          content: '이벤트 삭제',
          status: 'destructive',
          onPress: run(() => onDelete('SINGLE')),
        },
      ];

  const items: MenuItemData[] = [
    ...deleteItems,
    { id: 'copy', icon: Copy, content: '복제', onPress: run(onCopy) },
  ];

  // 화면 아래로 넘치지 않게 메뉴 높이만큼 위로 올린다
  const top = Math.min(anchorY, height - eventMenu.maxHeight);

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="메뉴 닫기"
      />

      <View style={[styles.menu, { top }]}>
        <Menu items={items} />
      </View>
    </Modal>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    right: eventMenu.right,
    width: eventMenu.width,
  },
});
