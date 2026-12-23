import type { TextStyle } from 'react-native';

import { colors } from '@/theme/colors';
import { fontFamily } from '@/theme/typography';

// # 글자 (Figma TDS)
// ⚠️ Figma는 Wanted Sans. 프로젝트에 같은 값의 토큰이 없어 Button의 labelTextStyle처럼
//    폰트만 기본값으로 두고 나머지는 Figma 값을 쓴다
// TODO: TDS Typo 토큰이 정해지면 교체
export const labelTextStyles = {
  // TDS/Headline/Headline Emphasized: Toolbar 제목
  headlineEmphasized: {
    fontFamily: fontFamily.default,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 20,
    letterSpacing: -0.2,
    color: colors.text.default,
  },
  // TDS/Headline/Headline: 묶음 제목 (iCloud, Gmail, 기타)
  headline: {
    fontFamily: fontFamily.default,
    fontSize: 17,
    fontWeight: '400',
    lineHeight: 20,
    letterSpacing: -0.2,
    color: colors.text.default,
  },
  // TDS/Subheadline/Subheadline: 목록의 캘린더 이름
  subheadline: {
    fontFamily: fontFamily.default,
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 18,
    letterSpacing: -0.2,
    color: colors.text.default,
  },
  // TDS/Title/Title1 Emphasized: 편집 화면의 캘린더 이름
  title1Emphasized: {
    fontFamily: fontFamily.default,
    fontSize: 28,
    fontWeight: '600',
    lineHeight: 33,
    letterSpacing: -0.38,
    color: colors.text.default,
  },
} satisfies Record<string, TextStyle>;
