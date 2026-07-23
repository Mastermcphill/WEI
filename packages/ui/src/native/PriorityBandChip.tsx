import * as React from 'react';
import { View, Text } from 'react-native';
import { priorityBand } from '../tokens';

// React Native counterpart of ../PriorityBandChip.tsx — same "no numeric-display variant"
// enforcement (Volume 4 §8), View/Text instead of span, since RN has no DOM elements at all.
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
    <View
      style={{
        alignSelf: 'flex-start',
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 999,
        backgroundColor: colors.bg,
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{LABELS[band]}</Text>
    </View>
  );
}
