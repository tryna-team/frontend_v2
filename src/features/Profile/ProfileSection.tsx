import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, palette } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { tempDesignValues } from '@/theme/tempDesignValues';
import { fontFamily } from '@/theme/typography';

// # 타입 영역
type ProfileSectionProps = {
  /** 섹션 제목. 없으면 카드만 그린다 (상단 계정 카드) */
  title?: string;
  /** 카드 안의 행들. 행 사이 구분선은 부르는 쪽에서 넣는다 */
  children: ReactNode;
};

// # Main component
// Figma Support·Donate·Info 프레임: 제목 + List1(흰 카드)
// TODO: [안건1] C안(별도 리스트 컴포넌트)으로 정해지면 카드 묶음도 함께 공용 컴포넌트로 옮길지 정한다
export default function ProfileSection({ title, children }: ProfileSectionProps) {
  return (
    <View style={styles.container}>
      {title ? <Text style={styles.title}>{title}</Text> : null}

      {/* 그림자와 모서리 자르기(overflow)를 한 View에 같이 두면 플랫폼에 따라 그림자가 잘릴 수 있어 두 겹으로 나눈다 */}
      <View style={styles.card}>
        <View style={styles.cardClip}>{children}</View>
      </View>
    </View>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    gap: tempDesignValues.profileSection.titleGap,
  },

  // Figma TDS/Headline/Headline (Wanted Sans 17/400/20/-0.2). 같은 값의 토큰이 없다
  // TODO: TDS Typo로 교체
  // TODO: 디자이너 확인. Figma 섹션 제목 색이 시맨틱 토큰이 아닌 검정(#000)이다 (다른 글자는 text/default #1c1630)
  title: {
    fontFamily: fontFamily.default,
    fontSize: 17,
    fontWeight: '400',
    lineHeight: 20,
    letterSpacing: -0.2,
    color: palette.black,
  },

  // Figma List1: 흰 배경, 모서리 24, 그림자 0 0 20 rgba(0,0,0,0.04)
  // Figma radius/semantic/large(24)는 코드 radius 토큰의 medium(24)과 같은 값이다
  card: {
    borderRadius: radius.medium,
    backgroundColor: colors.background.white,
    // TODO: 그림자 토큰 없음 (EventCreate Lists와 같은 값)
    boxShadow: '0 0 20px rgba(0, 0, 0, 0.04)',
  },

  cardClip: {
    borderRadius: radius.medium,
    overflow: 'hidden',
  },
});
