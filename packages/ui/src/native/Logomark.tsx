import * as React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { brand, themes } from '../tokens';

// React Native counterpart of ../Logomark.tsx — same path data, react-native-svg instead of DOM
// <svg>. RN cannot render web SVG JSX at all (no DOM), so this is a genuinely separate
// implementation, not a shared component; keep the path data in sync by hand if the mark ever
// changes (see WEI-DEC-0006).
export interface LogomarkProps {
  size?: number;
  variant?: 'color' | 'mono';
  monoColor?: string;
}

export function Logomark({ size = 40, variant = 'color', monoColor }: LogomarkProps) {
  if (variant === 'mono') {
    const stroke = monoColor ?? brand.accent.default;
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <Path d="M46 68 Q12 58 21 22" stroke={stroke} strokeWidth={13} strokeLinecap="round" />
        <Path d="M54 68 Q88 58 79 22" stroke={stroke} strokeWidth={13} strokeLinecap="round" />
        <Circle cx={50} cy={46} r={12} fill={stroke} />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <Rect width={100} height={100} rx={22.4} fill={brand.accent.default} />
      <Path d="M46 68 Q12 58 21 22" stroke={themes.light.bg[0]} strokeWidth={13} strokeLinecap="round" />
      <Path d="M54 68 Q88 58 79 22" stroke={themes.light.bg[0]} strokeWidth={13} strokeLinecap="round" />
      <Circle cx={50} cy={46} r={12} fill={brand.gold} />
    </Svg>
  );
}
