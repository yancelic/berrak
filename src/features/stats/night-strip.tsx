import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { formatNight } from '@/lib/date';
import { getLang, t } from '@/lib/i18n';
import { colors } from '@/lib/theme';

import type { NightMark } from './stats';

const STAGGER = 35; // ms between nights; 14 nights ≈ half a second, oldest first
const ease = { duration: 420, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System };

/**
 * One mark per night, oldest left. Height carries the meaning, not only color:
 * flat track = nothing recorded, short bar = recorded, tall bar = lucid.
 * Bars rise one after another; `glowLast` pulses the newest night (just saved).
 */
export function NightStrip({ nights, height = 20, glowLast }: { nights: NightMark[]; height?: number; glowLast?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2, height }}>
      {nights.map((n, i) => (
        <Bar
          key={n.date}
          night={n}
          index={i}
          target={n.lucid ? height : n.recorded ? height * 0.4 : 2}
          glow={!!glowLast && i === nights.length - 1}
        />
      ))}
    </View>
  );
}

function Bar({ night: n, index, target, glow }: { night: NightMark; index: number; target: number; glow: boolean }) {
  const h = useSharedValue(2);
  const opacity = useSharedValue(1);

  useEffect(() => {
    h.set(withDelay(index * STAGGER, withTiming(target, ease)));
  }, [h, index, target]);

  useEffect(() => {
    if (!glow) return;
    const pulse = withSequence(withTiming(0.35, { duration: 500 }), withTiming(1, { duration: 700 }));
    opacity.set(withDelay(500, withRepeat(pulse, 2, false, undefined, ReduceMotion.System)));
  }, [glow, opacity]);

  const anim = useAnimatedStyle(() => ({ height: h.get(), opacity: opacity.get() }));

  return (
    <Animated.View
      accessible
      accessibilityLabel={`${formatNight(n.date, getLang())}: ${n.lucid ? t('journal.lucid') : n.recorded ? t('stats.dreams') : '–'}`}
      style={[
        {
          flex: 1,
          backgroundColor: n.recorded ? colors.accent : colors.border,
          borderTopLeftRadius: n.recorded ? 2 : 0,
          borderTopRightRadius: n.recorded ? 2 : 0,
        },
        anim,
      ]}
    />
  );
}
