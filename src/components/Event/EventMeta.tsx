import { StyleSheet, Text, View } from 'react-native';
import { ArrowUpRight } from 'lucide-react-native';

import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import type { EventMetaProps } from './EventType';

// # 임시 디자인 수치
// TODO: TDS 토큰 정해지면 교체 (tempDesignValues.ts 머지 후 이동)
const META_WIDTH = 56;
const META_GAP = 2;
const LINKED_ICON_SIZE = 24;
const LINKED_ICON_STROKE = 1.8;

// # Main component
// Figma _Meta: Event 왼쪽 시간 영역 (폭 고정 56). state별 표시는 EventType 참고
export default function EventMeta(props: EventMetaProps) {
  return (
    <View style={styles.container}>
      {props.state === 'allday' && <Text style={styles.allday}>하루종일</Text>}

      {(props.state === 'startTime' || props.state === 'startToEnd') && (
        <Text style={styles.startTime}>{props.startTime}</Text>
      )}

      {props.state === 'startToEnd' && <Text style={styles.endTime}>{props.endTime}</Text>}

      {props.state === 'linked' && (
        <>
          <ArrowUpRight
            size={LINKED_ICON_SIZE}
            color={colors.icon.default}
            strokeWidth={LINKED_ICON_STROKE}
          />
          <Text style={styles.linked}>{props.linkedLabel}</Text>
        </>
      )}
    </View>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    width: META_WIDTH,
    gap: META_GAP,
  },
  startTime: {
    ...typography.title3Emphasized,
    color: colors.text.default,
  },
  endTime: {
    ...typography.caption1Emphasized,
    color: colors.text.additional,
  },
  allday: {
    ...typography.calloutEmphasized,
    color: colors.text.default,
  },
  linked: {
    ...typography.caption2,
    color: colors.text.default,
  },
});
