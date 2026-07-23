import * as React from 'react';
import { priorityBand } from './tokens';

// Volume 4 §8: "the Priority Band Chip component literally has no numeric-display variant."
// The prop type below enforces that at compile time — there is no `score` or `value` prop this
// component accepts, so a raw number can't be passed to it even by mistake.
export type PriorityBandValue = 'standard' | 'in_review' | 'high';

const LABELS: Record<PriorityBandValue, string> = {
  standard: 'Standard',
  in_review: 'In review',
  high: 'High priority',
};

export interface PriorityBandChipProps {
  band: PriorityBandValue;
}

export function PriorityBandChip({ band }: PriorityBandChipProps) {
  const colors = priorityBand[band];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 10px',
        borderRadius: 999,
        fontSize: 13,
        fontWeight: 600,
        background: colors.bg,
        color: colors.text,
      }}
    >
      {LABELS[band]}
    </span>
  );
}
