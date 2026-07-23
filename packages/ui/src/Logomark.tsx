import * as React from 'react';
import { brand, themes } from './tokens';

// Ported directly from the founder-provided WEI-icon-system.html (Decision Register WEI-DEC-0006)
// — two cupped hands lifting a sun, built as a single vector so every size (app icon down to a
// 32px favicon) is the same shape, never a scaled-down raster. `color` variant is white-on-green
// (the app-icon tile); `mono` is a single-color line version for contexts already carrying a
// background (nav bars, dark surfaces) — per the brief, if it stops reading as "hands + nation"
// at 40x40, it needs to simplify further, not gain detail; this shape is already at that floor.
export interface LogomarkProps {
  size?: number;
  variant?: 'color' | 'mono';
  /** Only used by the mono variant — defaults to the current brand accent. */
  monoColor?: string;
  className?: string;
}

export function Logomark({ size = 40, variant = 'color', monoColor, className }: LogomarkProps) {
  if (variant === 'mono') {
    const stroke = monoColor ?? brand.accent.default;
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={className} role="img" aria-label="WEI">
        <path d="M46 68 Q12 58 21 22" stroke={stroke} strokeWidth={13} strokeLinecap="round" />
        <path d="M54 68 Q88 58 79 22" stroke={stroke} strokeWidth={13} strokeLinecap="round" />
        <circle cx={50} cy={46} r={12} fill={stroke} />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      role="img"
      aria-label="WEI"
    >
      <rect width={100} height={100} rx={22.4} fill={brand.accent.default} />
      <path d="M46 68 Q12 58 21 22" stroke={themes.light.bg[0]} strokeWidth={13} strokeLinecap="round" />
      <path d="M54 68 Q88 58 79 22" stroke={themes.light.bg[0]} strokeWidth={13} strokeLinecap="round" />
      <circle cx={50} cy={46} r={12} fill={brand.gold} />
    </svg>
  );
}
