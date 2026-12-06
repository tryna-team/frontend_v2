import Svg, { Circle } from 'react-native-svg';

import { colors } from '@/theme/colors';

// # 타입 영역
type DotLIconProps = {
  size?: number;
  color?: string;
};

// # Main component
// Figma icon/Dot-L: Dot보다 큰 채운 원 (지름 20 / 24)
export default function DotLIcon({ size = 24, color = colors.icon.default }: DotLIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" fill={color} />
    </Svg>
  );
}
