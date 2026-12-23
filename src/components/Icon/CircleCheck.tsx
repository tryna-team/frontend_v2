import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme/colors';

// # 타입 영역
type CircleCheckIconProps = {
  size?: number;
  color?: string;
  checkColor?: string;
};

// # Main component
// Figma icon/circle-check: 색을 채운 원 + 흰색 체크
export default function CircleCheckIcon({
  size = 24,
  color = colors.icon.default,
  checkColor = colors.icon.white,
}: CircleCheckIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle
        cx="12"
        cy="12"
        r="10"
        fill={color}
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M16 9L10.5 14.5L8 12"
        stroke={checkColor}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
