import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import Chevron from '@/components/Icon/Chevron';
import ListItemLayout from '@/components/List/ListItemLayout';
import { colors, palette } from '@/theme/colors';
import { tempDesignValues } from '@/theme/tempDesignValues';
import { fontFamily } from '@/theme/typography';

// # 상수 영역
const LIST_ITEM = tempDesignValues.profileListItem;

// # 타입 영역
type ProfileListItemProps = {
  /** 왼쪽 아이콘(24) 또는 아바타(56) */
  leading: ReactNode;
  title: string;
  subtitle?: string;
  /** 제목·부제 줄 수 제한. 사용자 이름·이메일처럼 길이를 모르는 글자에 쓴다 */
  numberOfLines?: number;
  onPress?: () => void;
};

// # Main component
// Figma List(Status=Default·Pressed) > _List(Leading=True, Trailing=True)
// 행 전체가 하나의 버튼이고, 오른쪽 ›는 버튼이 아니라 표시용 아이콘이다
//
// TODO: [안건1] 리스트 행 구현 방식이 정해지면 이 파일만 바꾼다. 부르는 쪽(ProfileContent·ProfileAccount)은 그대로 둔다
// - 지금: 공용 컴포넌트를 고치지 않으려고 ListItemLayout은 그대로 쓰고, ›(Chevron)는 TodoList처럼 바깥에 붙였다
// - A안·B안: ListItemLayout 오른쪽 영역(trailing)에 Chevron을 넣고, 바깥에 붙인 Chevron과 chevronGap을 없앤다
// - C안: components/List에 새로 만드는 리스트 행 컴포넌트로 바꾸고, 이 파일은 지우거나 그 컴포넌트를 감싸기만 한다
// - Figma _Title·_Trailing의 Prominent(파랑)·Destructive(빨강) 변형은 프로필에서 쓰지 않아 만들지 않았다.
//   결정된 컴포넌트에서 함께 구현한다
export default function ProfileListItem({
  leading,
  title,
  subtitle,
  numberOfLines,
  onPress,
}: ProfileListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <View style={styles.layout}>
        <ListItemLayout
          leading={leading}
          middle={
            <View style={styles.title}>
              <Text style={styles.titleText} numberOfLines={numberOfLines}>
                {title}
              </Text>

              {subtitle ? (
                <Text style={styles.subtitleText} numberOfLines={numberOfLines}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
          }
          gap={LIST_ITEM.leadingGap}
        />
      </View>

      {/* Figma _Trailing(Style=Default): icon/chevron-right 18, 선 굵기 1.5 */}
      <Chevron
        direction="right"
        size={LIST_ITEM.chevronSize}
        color={colors.icon.disable}
        absoluteStrokeWidth
        style={styles.chevron}
      />
    </Pressable>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: LIST_ITEM.paddingHorizontal,
    paddingVertical: LIST_ITEM.paddingVertical,
  },

  // Figma List(Status=Pressed): Grey Opacity 100. 카드가 모서리를 잘라서 둥근 끝에 맞춰진다
  pressed: {
    backgroundColor: palette.greyOpacity[100],
  },

  layout: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    gap: LIST_ITEM.titleGap,
  },

  // Figma TDS/Subheadline (Wanted Sans 15/400/18/-0.2). 같은 값의 토큰이 없어
  // Button의 labelTextStyle처럼 폰트만 기본값으로 두고 나머지는 Figma 값을 쓴다
  // TODO: TDS Typo로 교체
  titleText: {
    fontFamily: fontFamily.default,
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 18,
    letterSpacing: -0.2,
    color: colors.text.default,
  },

  // Figma TDS/Caption/Caption1 (Wanted Sans 12/500/14/0). 같은 값의 토큰이 없다
  // TODO: TDS Typo로 교체
  subtitleText: {
    fontFamily: fontFamily.default,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 14,
    letterSpacing: 0,
    color: colors.text.default,
  },

  chevron: {
    marginLeft: LIST_ITEM.chevronGap,
  },
});
