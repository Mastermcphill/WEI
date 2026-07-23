import * as React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { brand } from '../tokens';

// React Native counterpart of ../CategoryIcon.tsx — same glyph data (Volume 4 §10, WEI-DEC-0006),
// react-native-svg instead of DOM <svg>. Keep in sync by hand with the web version; there is no
// shared rendering layer between the two since RN has no DOM.
export type CategoryIconKey =
  | 'medical'
  | 'education'
  | 'business'
  | 'housing'
  | 'coop_pools'
  | 'innovation'
  | 'food'
  | 'agriculture'
  | 'emergency'
  | 'everyday'
  | 'community';

export interface CategoryIconProps {
  category: CategoryIconKey;
  size?: number;
  color?: string;
}

export function CategoryIcon({ category, size = 28, color = brand.accent.default }: CategoryIconProps) {
  const base = <Path key="base" d="M4 16 Q12 22 20 16" stroke={color} strokeWidth={1.8} strokeLinecap="round" fill="none" />;

  const glyphs: Record<CategoryIconKey, React.ReactNode> = {
    medical: <Path d="M12 4 V12 M8 8 H16" stroke={color} strokeWidth={1.8} strokeLinecap="round" fill="none" />,
    education: (
      <>
        <Path d="M12 3 L20 7 L12 11 L4 7 Z" stroke={color} strokeWidth={1.6} strokeLinejoin="round" fill="none" />
        <Path d="M8 8.8 V12.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      </>
    ),
    business: (
      <>
        <Rect x={6} y={6} width={12} height={8} rx={1.6} stroke={color} strokeWidth={1.6} fill="none" />
        <Path d="M9.5 6 V4.6 Q9.5 3.6 10.5 3.6 H13.5 Q14.5 3.6 14.5 4.6 V6" stroke={color} strokeWidth={1.6} fill="none" />
      </>
    ),
    housing: (
      <>
        <Path d="M5 10 L12 4 L19 10" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Path d="M7 9.5 V14 H17 V9.5" stroke={color} strokeWidth={1.6} strokeLinejoin="round" fill="none" />
      </>
    ),
    coop_pools: (
      <>
        <Path d="M6 8 A6 6 0 0 1 17.5 5.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
        <Path d="M18 11 A6 6 0 0 1 6.5 13.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
        <Path d="M17.5 5.5 L19 4 M19 5.5 L19 4 L17.5 4" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
    innovation: (
      <>
        <Circle cx={12} cy={8} r={4.2} stroke={color} strokeWidth={1.6} fill="none" />
        <Path d="M10 12.2 H14 M10.6 14 H13.4" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      </>
    ),
    food: (
      <>
        <Path d="M5.5 10 H18.5 A6.5 5 0 0 1 5.5 10 Z" stroke={color} strokeWidth={1.6} strokeLinejoin="round" fill="none" />
        <Path d="M9.5 7 Q9.5 5 11 4.6" stroke={color} strokeWidth={1.3} strokeLinecap="round" fill="none" />
        <Path d="M13 7 Q13 5 14.5 4.6" stroke={color} strokeWidth={1.3} strokeLinecap="round" fill="none" />
      </>
    ),
    agriculture: (
      <>
        <Path d="M12 17 V9.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
        <Path d="M12 9.5 Q7.5 9.5 7.5 5 Q12 5 12 9.5" stroke={color} strokeWidth={1.6} fill="none" />
        <Path d="M12 9.5 Q16.5 9.5 16.5 5 Q12 5 12 9.5" stroke={color} strokeWidth={1.6} fill="none" />
      </>
    ),
    emergency: <Path d="M4.5 10 H8 L10 6 L13 14 L15 10 H19.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />,
    everyday: (
      <>
        <Path d="M6.5 10 H17.5 L16.3 16.5 H7.7 Z" stroke={color} strokeWidth={1.6} strokeLinejoin="round" fill="none" />
        <Path d="M9.2 10 Q9.2 6 12 6 Q14.8 6 14.8 10" stroke={color} strokeWidth={1.6} fill="none" />
      </>
    ),
    community: (
      <>
        <Circle cx={8} cy={8} r={2.1} stroke={color} strokeWidth={1.6} fill="none" />
        <Circle cx={16} cy={8} r={2.1} stroke={color} strokeWidth={1.6} fill="none" />
        <Circle cx={12} cy={13.5} r={2.1} stroke={color} strokeWidth={1.6} fill="none" />
        <Path d="M9.6 9.3 L11 11.8 M14.4 9.3 L13 11.8" stroke={color} strokeWidth={1.4} fill="none" />
      </>
    ),
  };

  const glyph = glyphs[category];
  if (!glyph) throw new Error(`CategoryIcon: no glyph designed yet for "${category}"`);

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {base}
      {glyph}
    </Svg>
  );
}
