import type { TextStyle } from 'react-native';

import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

// # 글자 (Figma TDS)
// TDS 글자 토큰에 기본 글자색을 더한다
export const labelTextStyles = {
  // TDS/Headline/Headline Emphasized: Toolbar 제목
  headlineEmphasized: {
    ...typography.headlineEmphasized,
    color: colors.text.default,
  },
  // TDS/Headline/Headline: 묶음 제목 (iCloud, Gmail, 기타)
  headline: {
    ...typography.headline,
    color: colors.text.default,
  },
  // TDS/Subheadline/Subheadline: 목록의 캘린더 이름
  subheadline: {
    ...typography.subheadline,
    color: colors.text.default,
  },
  // TDS/Title/Title1 Emphasized: 편집 화면의 캘린더 이름
  title1Emphasized: {
    ...typography.title1Emphasized,
    color: colors.text.default,
  },
} satisfies Record<string, TextStyle>;
