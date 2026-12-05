import { Pressable, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { Image, type ImageProps } from 'expo-image';

import { colors } from '@/theme/colors';
import { tempDesignValues } from '@/theme/tempDesignValues';
import { fontFamily } from '@/theme/typography';

import { profileAssets } from './profileAssets';
import type { ProfileSocialKey } from './ProfileType';

// # 상수 영역
const FOOTER = tempDesignValues.profileFooter;

const TAGLINE = '일상을 한결 가볍게, tryna';

const SOCIAL_LINKS: {
  key: ProfileSocialKey;
  label: string;
  source: ImageProps['source'];
}[] = [
  { key: 'instagram', label: '인스타그램', source: profileAssets.instagram },
  { key: 'youtube', label: '유튜브', source: profileAssets.youtube },
];

// 아이콘(18)은 작아서 누르는 영역을 넓힌다. 위아래는 최소 터치 높이(44)까지,
// 좌우는 아이콘 사이 간격(18)의 절반까지만 넓혀 두 아이콘의 누르는 영역이 겹치지 않게 한다
const MIN_TOUCH_SIZE = 44;
const SOCIAL_HIT_SLOP = {
  top: (MIN_TOUCH_SIZE - FOOTER.socialIconSize) / 2,
  bottom: (MIN_TOUCH_SIZE - FOOTER.socialIconSize) / 2,
  left: FOOTER.socialGap / 2,
  right: FOOTER.socialGap / 2,
};

// # 타입 영역
type ProfileFooterProps = {
  // TODO: 인스타그램·유튜브 주소가 정해지면 부르는 쪽(onPressAction)에서 링크를 연다
  onPressSocial?: (key: ProfileSocialKey) => void;
};

// # Main component
// Figma Footer: 로고 + 문구 + 버전 + SNS 아이콘(About us)
// TODO: 디자이너 확인. 뒤로가기(<) 버전 프레임(Profile Signined - Account 7086:135500)에는 푸터가 없다.
//   그 화면의 쓰임새가 정해지면 푸터를 숨기는 prop이 필요한지 정한다
export default function ProfileFooter({ onPressSocial }: ProfileFooterProps) {
  // app.json의 expo.version. 빌드한 앱에서는 빌드할 때의 값이다
  const version = Constants.expoConfig?.version;

  return (
    <View style={styles.container}>
      <View style={styles.brand}>
        <Image source={profileAssets.logo} style={styles.logo} contentFit="cover" />

        <View style={styles.info}>
          <Text style={styles.tagline}>{TAGLINE}</Text>
          {version ? <Text style={styles.version}>Ver.{version}</Text> : null}
        </View>
      </View>

      <View style={styles.social}>
        {SOCIAL_LINKS.map(({ key, label, source }) => (
          <Pressable
            key={key}
            onPress={() => onPressSocial?.(key)}
            hitSlop={SOCIAL_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={label}
          >
            <Image source={source} style={styles.socialIcon} contentFit="contain" />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: FOOTER.gap,
  },

  brand: {
    alignItems: 'center',
    gap: FOOTER.logoGap,
  },

  logo: {
    width: FOOTER.logoSize,
    height: FOOTER.logoSize,
    borderRadius: FOOTER.logoRadius,
  },

  info: {
    alignItems: 'center',
    gap: FOOTER.textGap,
  },

  // Figma TDS/Footnote (Wanted Sans 13/400/16/-0.14). 같은 값의 토큰이 없다
  // TODO: TDS Typo로 교체
  tagline: {
    fontFamily: fontFamily.default,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 16,
    letterSpacing: -0.14,
    color: colors.text.additional,
  },

  // Figma TDS/Caption/Caption2 (Wanted Sans 11/500/13/-0.1). 같은 값의 토큰이 없다
  // TODO: TDS Typo로 교체
  version: {
    fontFamily: fontFamily.default,
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 13,
    letterSpacing: -0.1,
    color: colors.text.disable,
  },

  social: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: FOOTER.socialGap,
  },

  socialIcon: {
    width: FOOTER.socialIconSize,
    height: FOOTER.socialIconSize,
  },
});
