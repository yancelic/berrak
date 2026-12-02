import { StyleSheet, Text, View } from 'react-native';

import { colors, font, minTouch, radius, space } from '@/lib/theme';
import { Pressy } from '@/lib/ui';

type Props = {
  label: string;
  value: string;
  onMinus: () => void;
  onPlus: () => void;
};

/** A labelled value with large − / + buttons; easier than a picker when half asleep. */
export function Stepper({ label, value, onMinus, onPlus }: Props) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { flex: 1 }]}>{label}</Text>
      <Pressy accessibilityRole="button" accessibilityLabel={`${label} −`} onPress={onMinus} style={styles.btn}>
        <Text style={styles.sign}>−</Text>
      </Pressy>
      <Text style={styles.value} accessibilityLiveRegion="polite">
        {value}
      </Text>
      <Pressy accessibilityRole="button" accessibilityLabel={`${label} +`} onPress={onPlus} style={styles.btn}>
        <Text style={styles.sign}>+</Text>
      </Pressy>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: minTouch },
  label: { ...font.body, color: colors.text },
  value: { ...font.button, color: colors.text, minWidth: 72, textAlign: 'center' },
  btn: {
    width: minTouch,
    height: minTouch,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sign: { ...font.title, color: colors.text },
});
