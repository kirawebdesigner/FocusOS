import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ReactNode } from "react";

import { useColors } from "@/hooks/use-colors";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  const colors = useColors();
  return (
    <View style={[styles.brandMark, compact && styles.brandMarkCompact, { borderColor: colors.primary }]}> 
      <View style={[styles.brandRingOuter, { borderColor: colors.primary }]}>
        <View style={[styles.brandRingInner, { borderColor: colors.primary }]}>
          <View style={[styles.brandDot, { backgroundColor: "#F0C27B" }]} />
        </View>
      </View>
    </View>
  );
}

export function IconButton({ name, onPress, label }: { name: keyof typeof MaterialIcons.glyphMap; onPress: () => void; label: string }) {
  const colors = useColors();
  return (
    <Pressable accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}>
      <MaterialIcons name={name} size={21} color={colors.foreground} />
    </Pressable>
  );
}

export function Pill({ children, active = false, onPress }: { children: ReactNode; active?: boolean; onPress?: () => void }) {
  const colors = useColors();
  const content = <Text style={[styles.pillText, { color: active ? "#0C1110" : colors.muted }]}>{children}</Text>;
  if (!onPress) return <View style={[styles.pill, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }]}>{content}</View>;
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.pill, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }, pressed && styles.pressed]}>{content}</Pressable>;
}

export function SectionHeader({ eyebrow, title, action, onAction }: { eyebrow?: string; title: string; action?: string; onAction?: () => void }) {
  const colors = useColors();
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderCopy}>
        {eyebrow ? <Text style={[styles.eyebrow, { color: colors.primary }]}>{eyebrow.toUpperCase()}</Text> : null}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
      </View>
      {action && onAction ? <Pressable onPress={onAction} style={({ pressed }) => [styles.textAction, pressed && styles.pressed]}><Text style={[styles.textActionLabel, { color: colors.primary }]}>{action}</Text></Pressable> : null}
    </View>
  );
}

export function PrimaryButton({ label, onPress, icon }: { label: string; onPress: () => void; icon?: keyof typeof MaterialIcons.glyphMap }) {
  const colors = useColors();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.primary }, pressed && styles.primaryPressed]}>
      <Text style={styles.primaryButtonText}>{label}</Text>
      {icon ? <MaterialIcons name={icon} size={18} color="#0C1110" /> : null}
    </Pressable>
  );
}

export function OutlineButton({ label, onPress, icon }: { label: string; onPress: () => void; icon?: keyof typeof MaterialIcons.glyphMap }) {
  const colors = useColors();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.outlineButton, { borderColor: colors.border, backgroundColor: colors.surface }, pressed && styles.pressed]}>
      {icon ? <MaterialIcons name={icon} size={18} color={colors.foreground} /> : null}
      <Text style={[styles.outlineButtonText, { color: colors.foreground }]}>{label}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  brandMark: { width: 54, height: 54, borderWidth: 1, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  brandMarkCompact: { width: 38, height: 38, borderRadius: 12 },
  brandRingOuter: { width: 32, height: 32, borderWidth: 1.5, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  brandRingInner: { width: 19, height: 19, borderWidth: 1.5, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  brandDot: { width: 5, height: 5, borderRadius: 3 },
  iconButton: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.68 },
  pill: { minHeight: 34, paddingHorizontal: 13, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  pillText: { fontSize: 12, fontWeight: "700", letterSpacing: 0.1 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 14 },
  sectionHeaderCopy: { gap: 3 },
  eyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  sectionTitle: { fontSize: 21, fontWeight: "800", letterSpacing: -0.3 },
  textAction: { paddingVertical: 4, paddingLeft: 12 },
  textActionLabel: { fontSize: 13, fontWeight: "700" },
  primaryButton: { minHeight: 54, paddingHorizontal: 20, borderRadius: 18, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 9 },
  primaryPressed: { transform: [{ scale: 0.98 }], opacity: 0.9 },
  primaryButtonText: { color: "#0C1110", fontSize: 15, fontWeight: "800", letterSpacing: 0.05 },
  outlineButton: { minHeight: 52, paddingHorizontal: 18, borderRadius: 17, borderWidth: 1, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  outlineButtonText: { fontSize: 14, fontWeight: "700" },
});
