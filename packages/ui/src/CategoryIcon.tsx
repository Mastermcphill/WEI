import * as React from 'react';
import { brand } from './tokens';

// Ported from WEI-icon-system.html (WEI-DEC-0006), extended to cover every Volume 3 §2 LaneName.
// Same cupping base on every glyph, different symbol held above it. All ten funding lanes plus
// Co-op Pools (a platform feature, not a lane, Vol.1.1 §17) now have a designed glyph —
// medical/education/business/housing/innovation/coop_pools shipped with the original brief;
// food/agriculture/emergency/everyday/community were designed in this pass, extending the same
// visual language (24x24 viewBox, ~1.6-1.8 stroke, shared cupping base) rather than introducing
// a new icon style. CategoryIcon still throws on an unknown key rather than silently rendering
// nothing — there is no longer a legitimate LaneName this should ever trigger for, so a thrown
// error here means a NEW lane was added to @wei/contracts without a matching glyph.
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

const PATHS: Record<CategoryIconKey, React.ReactNode> = {
  medical: (
    <>
      <path d="M12 4 V12 M8 8 H16" strokeLinecap="round" />
    </>
  ),
  education: (
    <>
      <path d="M12 3 L20 7 L12 11 L4 7 Z" strokeLinejoin="round" strokeWidth={1.6} />
      <path d="M8 8.8 V12.5" strokeLinecap="round" strokeWidth={1.6} />
    </>
  ),
  business: (
    <>
      <rect x={6} y={6} width={12} height={8} rx={1.6} strokeWidth={1.6} />
      <path d="M9.5 6 V4.6 Q9.5 3.6 10.5 3.6 H13.5 Q14.5 3.6 14.5 4.6 V6" strokeWidth={1.6} />
    </>
  ),
  housing: (
    <>
      <path d="M5 10 L12 4 L19 10" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} />
      <path d="M7 9.5 V14 H17 V9.5" strokeLinejoin="round" strokeWidth={1.6} />
    </>
  ),
  coop_pools: (
    <>
      <path d="M6 8 A6 6 0 0 1 17.5 5.5" strokeLinecap="round" strokeWidth={1.6} />
      <path d="M18 11 A6 6 0 0 1 6.5 13.5" strokeLinecap="round" strokeWidth={1.6} />
      <path d="M17.5 5.5 L19 4 M19 5.5 L19 4 L17.5 4" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} />
    </>
  ),
  innovation: (
    <>
      <circle cx={12} cy={8} r={4.2} strokeWidth={1.6} />
      <path d="M10 12.2 H14 M10.6 14 H13.4" strokeLinecap="round" strokeWidth={1.6} />
    </>
  ),
  // A simple bowl with rising steam — reads as "a meal," distinct from Agriculture's growing
  // plant even though both are food-adjacent (one is the harvested/prepared side, one is the
  // growing/production side).
  food: (
    <>
      <path d="M5.5 10 H18.5 A6.5 5 0 0 1 5.5 10 Z" strokeLinejoin="round" strokeWidth={1.6} />
      <path d="M9.5 7 Q9.5 5 11 4.6" strokeLinecap="round" strokeWidth={1.3} />
      <path d="M13 7 Q13 5 14.5 4.6" strokeLinecap="round" strokeWidth={1.3} />
    </>
  ),
  // A sprouting seedling — two leaves off a single stem, distinct from Food's bowl.
  agriculture: (
    <>
      <path d="M12 17 V9.5" strokeLinecap="round" strokeWidth={1.6} />
      <path d="M12 9.5 Q7.5 9.5 7.5 5 Q12 5 12 9.5" strokeWidth={1.6} />
      <path d="M12 9.5 Q16.5 9.5 16.5 5 Q12 5 12 9.5" strokeWidth={1.6} />
    </>
  ),
  // A pulse/EKG line — reads as "urgent" without duplicating Medical's cross; the Emergency Lane
  // rides on top of T1/T2 verification with an expedited path (Volume 2 Part A), and this glyph
  // is meant to read as "speed" more than "hospital."
  emergency: (
    <>
      <path d="M4.5 10 H8 L10 6 L13 14 L15 10 H19.5" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} />
    </>
  ),
  // A simple carried basket — everyday needs are the broadest, least dramatic lane (phone
  // credit, groceries, transport), so the glyph is deliberately the plainest/least symbolic one
  // in the set rather than reaching for a specific object.
  everyday: (
    <>
      <path d="M6.5 10 H17.5 L16.3 16.5 H7.7 Z" strokeLinejoin="round" strokeWidth={1.6} />
      <path d="M9.2 10 Q9.2 6 12 6 Q14.8 6 14.8 10" strokeWidth={1.6} />
    </>
  ),
  // Three connected nodes — Community Projects are inherently plural/collective, unlike every
  // other lane which centers one requester; this is the one glyph in the set that isn't a
  // single held object, deliberately, since a group is the actual subject.
  community: (
    <>
      <circle cx={8} cy={8} r={2.1} strokeWidth={1.6} />
      <circle cx={16} cy={8} r={2.1} strokeWidth={1.6} />
      <circle cx={12} cy={13.5} r={2.1} strokeWidth={1.6} />
      <path d="M9.6 9.3 L11 11.8 M14.4 9.3 L13 11.8" strokeWidth={1.4} />
    </>
  ),
};

export interface CategoryIconProps {
  category: CategoryIconKey;
  size?: number;
  color?: string;
  className?: string;
}

export function CategoryIcon({ category, size = 28, color = brand.accent.default, className }: CategoryIconProps) {
  const glyph = PATHS[category];
  if (!glyph) throw new Error(`CategoryIcon: no glyph designed yet for "${category}"`);

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} className={className}>
      <path d="M4 16 Q12 22 20 16" strokeLinecap="round" />
      {glyph}
    </svg>
  );
}
