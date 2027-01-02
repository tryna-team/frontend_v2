import { Text, View } from 'react-native';

import * as theme from '@/theme/temp';

export default function ColorExample() {
  return <View style={{ width: 100, height: 100, backgroundColor: theme.palette.blue[500] }} />;
}

export function TypographyExample() {
  return (
    <View style={{ gap: theme.spacing.gap.small }}>
      <Text style={[theme.typography.title1Emphasized, { color: theme.colors.text.default }]}>
        오늘의 일정
      </Text>
      <Text style={[theme.typography.body, { color: theme.colors.text.default }]}>
        오늘의 일정을 확인하세요.
      </Text>
      <Text style={[theme.typography.bodyMedium, { color: theme.colors.text.additional }]}>
        새로운 일정을 추가할 수 있어요.
      </Text>
    </View>
  );
}

export function SpacingExample() {
  return (
    <View
      style={{
        margin: theme.spacing.margin.small,
        padding: theme.spacing.padding.medium,
        gap: theme.spacing.gap.small,
        backgroundColor: theme.colors.calendar.blue.container,
      }}
    >
      <Text>첫 번째 항목</Text>
      <Text>두 번째 항목</Text>
    </View>
  );
}

export function RadiusExample() {
  return (
    <View
      style={{
        width: 100,
        height: 100,
        borderRadius: theme.radius.medium,
        backgroundColor: theme.colors.tint.default,
      }}
    />
  );
}
