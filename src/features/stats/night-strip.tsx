import { View } from 'react-native';

import { formatNight } from '@/lib/date';
import { getLang, t } from '@/lib/i18n';
import { colors } from '@/lib/theme';

import type { NightMark } from './stats';

/**
 * One mark per night, oldest left. Height carries the meaning, not only color:
 * flat track = nothing recorded, short bar = recorded, tall bar = lucid.
 */
export function NightStrip({ nights, height = 20 }: { nights: NightMark[]; height?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2, height }}>
      {nights.map((n) => (
        <View
          key={n.date}
          accessible
          accessibilityLabel={`${formatNight(n.date, getLang())}: ${
            n.lucid ? t('journal.lucid') : n.recorded ? t('stats.dreams') : '–'
          }`}
          style={{
            flex: 1,
            height: n.lucid ? height : n.recorded ? height * 0.4 : 2,
            backgroundColor: n.recorded ? colors.accent : colors.border,
            borderTopLeftRadius: n.recorded ? 2 : 0,
            borderTopRightRadius: n.recorded ? 2 : 0,
          }}
        />
      ))}
    </View>
  );
}
