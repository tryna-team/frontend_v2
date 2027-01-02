import type { FontFamilyDefinition } from 'expo-font';

import { fontFamily, fontWeight } from '@/theme/typography';

// # 앱 글꼴 (Figma TDS: Wanted Sans)
// 루트 레이아웃의 useFonts에 넘긴다. 한 이름에 굵기별 파일을 묶어, typography 토큰의 fontWeight로 파일이 골라진다
// 굵기를 추가할 때도 이 배열에 넣는다 (같은 이름의 글꼴은 한 번만 불러온다)
// 글꼴 출처: https://github.com/wanteddev/wanted-sans (v1.0.3, 라이선스: assets/fonts/OFL.txt)
export const appFonts: FontFamilyDefinition[] = [
  {
    fontFamily: fontFamily.wantedSans,
    fontDefinitions: [
      {
        path: require('../../assets/fonts/WantedSans-Regular.otf'),
        weight: fontWeight.regular,
        style: 'normal',
      },
      {
        path: require('../../assets/fonts/WantedSans-Medium.otf'),
        weight: fontWeight.medium,
        style: 'normal',
      },
      {
        path: require('../../assets/fonts/WantedSans-SemiBold.otf'),
        weight: fontWeight.semiBold,
        style: 'normal',
      },
    ],
  },
];
