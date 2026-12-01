import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from './i18n';
import { colors, font, minTouch, radius, space } from './theme';

export type IconName = keyof typeof Ionicons.glyphMap;

type ButtonProps = {
  label: string;
  icon?: IconName;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'quiet';
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, icon, onPress, kind = 'primary', busy, style }: ButtonProps) {
  const ink = kind === 'primary' ? colors.onAccent : kind === 'quiet' ? colors.textMuted : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy }}
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[kind], pressed && styles.pressed, style]}
    >
      {icon && <Ionicons name={icon} size={22} color={ink} />}
      <Text style={[styles.buttonLabel, kind === 'primary' ? styles.onAccent : kind === 'quiet' && styles.muted]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Icon-only control; `label` is what screen readers announce. */
export function IconButton({ icon, label, onPress, color = colors.text, size = 26 }: {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  size?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={size} color={color} />
    </Pressable>
  );
}

export function BackButton() {
  return (
    <View style={styles.back}>
      <IconButton icon="chevron-back" label={t('common.back')} onPress={() => router.back()} />
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipLabel, selected && styles.onAccent]}>{label}</Text>
    </Pressable>
  );
}

/** Scrollable screen with a back link and a title. */
export function Screen({ title, children, footer }: { title: string; children: ReactNode; footer?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <BackButton />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {children}
      </ScrollView>
      {footer && <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>{footer}</View>}
    </View>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <Text style={styles.section}>{children}</Text>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  back: { paddingHorizontal: space.sm, alignSelf: 'flex-start' },
  iconButton: { width: minTouch, height: minTouch, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md },
  title: { ...font.title, color: colors.text },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md, backgroundColor: colors.surface, gap: space.sm },
  section: { ...font.caption, color: colors.textMuted, marginTop: space.md },
  button: {
    minHeight: minTouch,
    borderRadius: radius.pill,
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  primary: { backgroundColor: colors.accent },
  secondary: { borderWidth: 1, borderColor: colors.border },
  quiet: {},
  pressed: { opacity: 0.85 },
  buttonLabel: { ...font.button, color: colors.text },
  onAccent: { color: colors.onAccent },
  muted: { ...font.body, color: colors.textMuted },
  chip: {
    minHeight: 44,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipLabel: { ...font.body, color: colors.text },
  text: { ...font.body, color: colors.text },
  textMuted: { ...font.body, color: colors.textMuted },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
