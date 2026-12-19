import React, { useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors, type Palette } from '../theme/colors';
import { DISABLED_OPACITY, PRESSED_OPACITY, TOUCH, iconSize, maxWidth, radius, space, type } from '../theme/tokens';
import { useReducedMotion } from './useReducedMotion';
import { useWideScreen } from './useWideScreen';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Decorative icon: the text next to it carries the meaning, so screen readers skip it. */
export function Icon({ name, color, size = iconSize.md }: { name: IconName; color?: keyof Palette; size?: number }) {
  const c = useColors();
  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <MaterialCommunityIcons name={name} size={size} color={c[color ?? 'accent']} />
    </View>
  );
}

export function IconBadge({ name, large = false }: { name: IconName; large?: boolean }) {
  const c = useColors();
  return (
    <View style={[large ? styles.badgeLarge : styles.badge, { backgroundColor: c.accentSoft }]}>
      <Icon name={name} size={large ? iconSize.lg : iconSize.md} />
    </View>
  );
}

export function Screen({
  children,
  scroll = true,
  narrow = false,
  gradient = false,
  bottom = false,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  /** Keeps content clear of the bottom edge, for screens shown without the tab bar. */
  bottom?: boolean;
  /** Keeps a single narrow column even on desktop, for forms and the session. */
  narrow?: boolean;
  gradient?: boolean;
}) {
  const c = useColors();
  const wide = useWideScreen();
  const inner = (
    <View style={[styles.inner, { maxWidth: wide && !narrow ? maxWidth.wide : maxWidth.narrow }]}>{children}</View>
  );
  return (
    <SafeAreaView
      edges={bottom ? ['top', 'bottom'] : ['top']}
      style={[
        styles.screen,
        { backgroundColor: c.background },
        gradient && {
          experimental_backgroundImage: `linear-gradient(180deg, ${c.gradientTop}, ${c.gradientBottom})`,
          // react-native-web knows the property by its CSS name.
          backgroundImage: `linear-gradient(180deg, ${c.gradientTop}, ${c.gradientBottom})`,
        },
      ]}
    >
      {scroll ? <ScrollView contentContainerStyle={styles.scroll}>{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

/** Rows of equal cells, for repeated items such as tiles or cards. The last row keeps the cell width. */
export function Grid({
  columns,
  gap = 'lg',
  children,
}: {
  columns: number;
  gap?: keyof typeof space;
  children: React.ReactNode;
}) {
  const items = React.Children.toArray(children);
  const rows: React.ReactNode[][] = [];
  for (let i = 0; i < items.length; i += columns) rows.push(items.slice(i, i + columns));
  const spacing = { gap: space[gap] };
  return (
    <View style={spacing}>
      {rows.map((row, r) => (
        <View key={r} style={[styles.gridRow, spacing]}>
          {row.map((item, i) => (
            <View key={React.isValidElement(item) && item.key !== null ? item.key : i} style={styles.gridCell}>
              {item}
            </View>
          ))}
          {Array.from({ length: columns - row.length }, (_, i) => (
            <View key={`empty-${i}`} style={styles.gridCell} />
          ))}
        </View>
      ))}
    </View>
  );
}

/** Two columns side by side on desktop, one under the other otherwise. */
export function Columns({
  left,
  right,
  rightWeight = 1,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
  /** How much wider than the left column the right one is. */
  rightWeight?: number;
}) {
  const wide = useWideScreen();
  return (
    <View style={wide ? styles.columns : styles.stack}>
      <View style={[styles.stack, wide && styles.column]}>{left}</View>
      <View style={[styles.stack, wide && { flex: rightWeight }]}>{right}</View>
    </View>
  );
}

export function Title({ children }: { children: React.ReactNode }) {
  const c = useColors();
  return (
    <Text accessibilityRole="header" style={[type.title, { color: c.text }]}>
      {children}
    </Text>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.header}>
      <Title>{title}</Title>
      {subtitle ? <Body muted>{subtitle}</Body> : null}
    </View>
  );
}

/** A large number, such as the session clock or the streak count. */
export function Display({ children, label }: { children: React.ReactNode; label?: string }) {
  const c = useColors();
  return (
    <Text accessibilityLabel={label} style={[type.display, styles.tabular, { color: c.text }]}>
      {children}
    </Text>
  );
}

export function Heading({ children }: { children: React.ReactNode }) {
  const c = useColors();
  return (
    <Text accessibilityRole="header" style={[type.heading, { color: c.text }]}>
      {children}
    </Text>
  );
}

export function Body({ children, muted = false }: { children: React.ReactNode; muted?: boolean }) {
  const c = useColors();
  return <Text style={[type.body, { color: muted ? c.muted : c.text }]}>{children}</Text>;
}

export function Caption({ children, color = 'muted' }: { children: React.ReactNode; color?: keyof Palette }) {
  const c = useColors();
  return <Text style={[type.caption, { color: c[color] }]}>{children}</Text>;
}

export function ErrorText({ children }: { children: React.ReactNode }) {
  const c = useColors();
  return (
    <Text accessibilityRole="alert" style={[type.body, { color: c.danger }]}>
      {children}
    </Text>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const c = useColors();
  return <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }, style]}>{children}</View>;
}

type ButtonKind = 'primary' | 'secondary' | 'danger';

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled = false,
  icon,
}: {
  label: string;
  onPress: () => void;
  kind?: ButtonKind;
  disabled?: boolean;
  icon?: IconName;
}) {
  const c = useColors();
  const still = useReducedMotion();
  const bg = kind === 'primary' ? c.accent : 'transparent';
  const fg: keyof Palette = kind === 'primary' ? 'accentText' : kind === 'danger' ? 'danger' : 'accent';
  const border = kind === 'primary' ? c.accent : kind === 'danger' ? c.danger : c.border;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: border, opacity: disabled ? DISABLED_OPACITY : pressed ? PRESSED_OPACITY : 1 },
        pressed && !still && styles.pressed,
      ]}
    >
      {icon ? <Icon name={icon} color={fg} size={iconSize.sm} /> : null}
      <Text style={[type.label, { color: c[fg] }]}>{label}</Text>
    </Pressable>
  );
}

export function Choice<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  const c = useColors();
  return (
    <View style={styles.choiceRow}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={({ pressed }) => [
              styles.chip,
              {
                borderColor: selected ? c.accent : c.border,
                backgroundColor: selected ? c.accent : 'transparent',
                opacity: pressed ? PRESSED_OPACITY : 1,
              },
            ]}
          >
            <Text style={[type.label, { color: selected ? c.accentText : c.text }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Row({ label, icon, children }: { label: string; icon?: IconName; children: React.ReactNode }) {
  const c = useColors();
  return (
    <View style={styles.row}>
      {icon ? <Icon name={icon} /> : null}
      <Text style={[type.body, styles.grow, { color: c.text }]}>{label}</Text>
      {children}
    </View>
  );
}

export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  const c = useColors();
  // react-native-web colours the "on" thumb with its own prop, which React Native's types don't list.
  const webOnly = { activeThumbColor: c.accent };
  return (
    <Switch
      value={value}
      onValueChange={onChange}
      accessibilityLabel={label}
      trackColor={{ false: c.border, true: c.accentSoft }}
      thumbColor={value ? c.accent : c.muted}
      {...webOnly}
    />
  );
}

export function TextField({ style, onFocus, onBlur, ...props }: ComponentProps<typeof TextInput>) {
  const c = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholderTextColor={c.muted}
      {...props}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[
        type.body,
        styles.field,
        { borderColor: focused ? c.accent : c.border, color: c.text, backgroundColor: c.background },
        style,
      ]}
    />
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const c = useColors();
  const pct = Math.round(Math.min(Math.max(value, 0), 1) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: pct }}
      style={[styles.track, { backgroundColor: c.track }]}
    >
      <View style={[styles.fill, { width: `${pct}%`, backgroundColor: c.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flexGrow: 1 },
  inner: { flex: 1, padding: space.xl, gap: space.lg, width: '100%', alignSelf: 'center' },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: space.lg },
  column: { flex: 1 },
  gridRow: { flexDirection: 'row' },
  gridCell: { flex: 1 },
  tabular: { fontVariant: ['tabular-nums'] },
  stack: { gap: space.lg },
  header: { gap: space.xs },
  card: { borderWidth: 1, borderRadius: radius.lg, padding: space.xl, gap: space.md },
  badge: { width: TOUCH, height: TOUCH, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  badgeLarge: {
    width: TOUCH * 2,
    height: TOUCH * 2,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    flexDirection: 'row',
    gap: space.sm,
    minHeight: TOUCH + space.xs,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingVertical: space.md,
    paddingHorizontal: space.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.98 }] },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    minHeight: TOUCH,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: TOUCH },
  grow: { flex: 1 },
  field: { minHeight: TOUCH, borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: space.md },
  track: { height: space.sm, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
