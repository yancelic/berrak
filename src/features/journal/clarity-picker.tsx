import { StyleSheet, Text, View } from 'react-native';

import { t } from '@/lib/i18n';
import { colors, font, minTouch, radius, space } from '@/lib/theme';
import { Pressy } from '@/lib/ui';

const LEVELS = [1, 2, 3, 4, 5];

type Props = { value: number | null; onChange: (value: number | null) => void };

/** 1–5; tapping the selected level clears it, since clarity is optional. */
export function ClarityPicker({ value, onChange }: Props) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {LEVELS.map((level) => {
        const selected = level === value;
        return (
          <Pressy
            key={level}
            accessibilityRole="radio"
            accessibilityLabel={t('record.clarityValue', { value: level })}
            accessibilityState={{ selected }}
            style={[styles.item, selected && styles.selected]}
            onPress={() => onChange(selected ? null : level)}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>{level}</Text>
          </Pressy>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm },
  item: {
    flex: 1,
    minHeight: minTouch,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  label: { ...font.button, color: colors.text },
  selectedLabel: { color: colors.onAccent },
});
