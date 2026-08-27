import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { BrandMark, IconButton, OutlineButton, Pill, PrimaryButton, SectionHeader } from "@/components/focus-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useFocus } from "@/lib/focus-state";
import { formatDuration, formatMinutes, getRemainingSeconds } from "@/lib/focus-utils";

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const { onboarded, modes, selectedModeId, activeMode, sessions, dailyFocusMinutes, completeOnboarding, startSession } = useFocus();
  const [onboardingMode, setOnboardingMode] = useState("study");
  const activeSession = sessions.find((session) => session.status === "active");
  const [remaining, setRemaining] = useState(activeSession ? getRemainingSeconds(activeSession.startedAt, activeSession.durationSeconds) : 0);

  useEffect(() => {
    if (!activeSession) {
      setRemaining(0);
      return;
    }
    const tick = () => setRemaining(getRemainingSeconds(activeSession.startedAt, activeSession.durationSeconds));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  const selectedMode = useMemo(() => modes.find((mode) => mode.id === selectedModeId) ?? modes[0], [modes, selectedModeId]);
  const focusMode = activeMode ?? selectedMode;
  const todayLabel = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric" }).format(new Date());

  const beginMode = (modeId: string) => {
    startSession(modeId);
    router.push("/(tabs)/focus");
  };

  const finishOnboarding = () => {
    completeOnboarding(onboardingMode);
    router.push("/(tabs)/focus");
  };

  return (
    <ScreenContainer containerClassName="bg-background" className="px-5 pt-4">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}>
          <View style={styles.headerBrand}>
            <BrandMark compact />
            <View>
              <Text style={[styles.wordmark, { color: colors.foreground }]}>Focus OS</Text>
              <Text style={[styles.dateLabel, { color: colors.muted }]}>{todayLabel}</Text>
            </View>
          </View>
          <IconButton name="notifications-none" label="Notifications" onPress={() => router.push("/(tabs)/more")} />
        </View>

        {!onboarded ? (
          <View style={[styles.welcomeCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.welcomeOrb, { backgroundColor: colors.primary }]}>
              <MaterialIcons name="north-east" size={21} color="#0C1110" />
            </View>
            <Text style={[styles.heroTitle, { color: colors.foreground }]}>What matters now?</Text>
            <Text style={[styles.heroCopy, { color: colors.muted }]}>Set an intention. We’ll shape the phone around it.</Text>
            <View style={styles.intentGrid}>
              {[{ id: "study", label: "Study", icon: "menu-book" }, { id: "build", label: "Build", icon: "code" }, { id: "read", label: "Read", icon: "auto-stories" }, { id: "personal", label: "Custom", icon: "tune" }].map((item) => (
                <Pressable key={item.id} onPress={() => setOnboardingMode(item.id)} style={({ pressed }) => [styles.intentOption, { borderColor: onboardingMode === item.id ? colors.primary : colors.border, backgroundColor: onboardingMode === item.id ? "rgba(143,224,181,0.12)" : colors.background }, pressed && styles.pressed]}>
                  <MaterialIcons name={item.icon as keyof typeof MaterialIcons.glyphMap} size={20} color={onboardingMode === item.id ? colors.primary : colors.muted} />
                  <Text style={[styles.intentLabel, { color: onboardingMode === item.id ? colors.foreground : colors.muted }]}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
            <PrimaryButton label={`Continue with ${onboardingMode === "personal" ? "Custom" : modes.find((mode) => mode.id === onboardingMode)?.name ?? "Study"}`} onPress={finishOnboarding} icon="arrow-forward" />
            <Text style={[styles.privacyNote, { color: colors.muted }]}><MaterialIcons name="lock-outline" size={13} color={colors.muted} /> No account. Your data stays on this device.</Text>
          </View>
        ) : activeSession ? (
          <View style={[styles.activeCard, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
            <View style={styles.activeTopRow}>
              <View>
                <Text style={[styles.eyebrow, { color: colors.primary }]}>FOCUSING NOW</Text>
                <Text style={[styles.activeTitle, { color: colors.foreground }]}>{activeSession.modeName}</Text>
              </View>
              <View style={[styles.liveDot, { backgroundColor: colors.primary }]} />
            </View>
            <Text style={[styles.timerLarge, { color: colors.foreground }]}>{formatDuration(remaining)}</Text>
            <View style={styles.activeMetaRow}>
              <Text style={[styles.activeMeta, { color: colors.muted }]}><MaterialIcons name="shield" size={14} color={colors.primary} /> Restrictions active</Text>
              <Text style={[styles.activeMeta, { color: colors.muted }]}>{focusMode.dnd ? "DND on" : "DND off"}</Text>
            </View>
            <PrimaryButton label="Open session" onPress={() => router.push("/(tabs)/focus")} icon="open-in-new" />
          </View>
        ) : (
          <View style={[styles.nextCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.nextCopy}>
              <Text style={[styles.eyebrow, { color: colors.primary }]}>NEXT INTENTION</Text>
              <Text style={[styles.nextTitle, { color: colors.foreground }]}>{focusMode.name}</Text>
              <Text style={[styles.nextDescription, { color: colors.muted }]}>{focusMode.description}</Text>
            </View>
            <View style={styles.nextActionRow}>
              <Pill active>{formatMinutes(focusMode.durationMinutes)}</Pill>
              <Pill>{focusMode.blocked.length} blocked groups</Pill>
              <View style={styles.flexSpacer} />
              <Pressable onPress={() => router.push("/(tabs)/focus")} style={({ pressed }) => [styles.circleAction, { backgroundColor: colors.primary }, pressed && styles.pressed]}><MaterialIcons name="arrow-forward" size={20} color="#0C1110" /></Pressable>
            </View>
          </View>
        )}

        <View style={styles.metricsRow}>
          {[{ label: "Focus today", value: formatMinutes(dailyFocusMinutes), icon: "center-focus-strong" }, { label: "Screen time", value: "—", icon: "smartphone" }, { label: "Distraction", value: "—", icon: "visibility-off" }].map((metric) => (
            <View key={metric.label} style={[styles.metricCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <MaterialIcons name={metric.icon as keyof typeof MaterialIcons.glyphMap} size={18} color={metric.label === "Focus today" ? colors.primary : colors.muted} />
              <Text style={[styles.metricValue, { color: colors.foreground }]}>{metric.value}</Text>
              <Text style={[styles.metricLabel, { color: colors.muted }]}>{metric.label}</Text>
            </View>
          ))}
        </View>

        <SectionHeader eyebrow="QUICK START" title="Choose your environment" action="See all" onAction={() => router.push("/(tabs)/focus")} />
        <View style={styles.modeList}>
          {modes.slice(0, 3).map((mode) => (
            <Pressable key={mode.id} onPress={() => beginMode(mode.id)} style={({ pressed }) => [styles.modeRow, { borderColor: colors.border, backgroundColor: colors.surface }, pressed && styles.pressed]}>
              <View style={[styles.modeIcon, { backgroundColor: `${mode.accent}22` }]}><MaterialIcons name={mode.type === "build" ? "construction" : mode.type === "read" ? "menu-book" : "school"} size={19} color={mode.accent} /></View>
              <View style={styles.modeCopy}><Text style={[styles.modeName, { color: colors.foreground }]}>{mode.name}</Text><Text style={[styles.modeMeta, { color: colors.muted }]}>{formatMinutes(mode.durationMinutes)} · {mode.blocked.slice(0, 2).join(" · ")}</Text></View>
              <MaterialIcons name="play-circle-outline" size={23} color={colors.primary} />
            </Pressable>
          ))}
        </View>

        <View style={[styles.privacyStrip, { borderColor: colors.border }]}>
          <MaterialIcons name="verified-user" size={18} color={colors.primary} />
          <View style={styles.privacyStripCopy}><Text style={[styles.privacyStripTitle, { color: colors.foreground }]}>Private by default</Text><Text style={[styles.privacyStripText, { color: colors.muted }]}>Focus history is stored locally. No account required.</Text></View>
          <MaterialIcons name="chevron-right" size={18} color={colors.muted} />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 34, gap: 22 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerBrand: { flexDirection: "row", alignItems: "center", gap: 11 },
  wordmark: { fontSize: 16, fontWeight: "800", letterSpacing: -0.2 },
  dateLabel: { fontSize: 11, marginTop: 2 },
  welcomeCard: { borderWidth: 1, borderRadius: 24, padding: 21, gap: 15 },
  welcomeOrb: { width: 40, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  heroTitle: { fontSize: 28, lineHeight: 33, fontWeight: "800", letterSpacing: -0.7, marginTop: 1 },
  heroCopy: { fontSize: 14, lineHeight: 20, marginTop: -7, maxWidth: 290 },
  intentGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 1 },
  intentOption: { width: "48%", minHeight: 56, borderWidth: 1, borderRadius: 15, paddingHorizontal: 13, flexDirection: "row", alignItems: "center", gap: 9 },
  intentLabel: { fontSize: 13, fontWeight: "700" },
  privacyNote: { fontSize: 11, textAlign: "center", marginTop: -2 },
  activeCard: { borderWidth: 1, borderRadius: 24, padding: 21, gap: 16 },
  activeTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  eyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  activeTitle: { fontSize: 24, fontWeight: "800", marginTop: 5 },
  liveDot: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  timerLarge: { fontSize: 56, fontWeight: "300", letterSpacing: -2, marginVertical: 2 },
  activeMetaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  activeMeta: { fontSize: 12, fontWeight: "600" },
  nextCard: { borderWidth: 1, borderRadius: 24, padding: 21, gap: 19 },
  nextCopy: { gap: 6 },
  nextTitle: { fontSize: 28, lineHeight: 32, fontWeight: "800", letterSpacing: -0.7 },
  nextDescription: { fontSize: 14, lineHeight: 20, maxWidth: 300 },
  nextActionRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  flexSpacer: { flex: 1 },
  circleAction: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  metricsRow: { flexDirection: "row", gap: 9 },
  metricCard: { flex: 1, borderRadius: 17, borderWidth: 1, padding: 13, minHeight: 97, justifyContent: "space-between" },
  metricValue: { fontSize: 22, fontWeight: "800", letterSpacing: -0.6 },
  metricLabel: { fontSize: 10, fontWeight: "700", lineHeight: 13 },
  modeList: { gap: 9 },
  modeRow: { minHeight: 68, borderRadius: 17, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 11, flexDirection: "row", alignItems: "center", gap: 12 },
  modeIcon: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  modeCopy: { flex: 1, gap: 4 },
  modeName: { fontSize: 14, fontWeight: "800" },
  modeMeta: { fontSize: 11 },
  privacyStrip: { borderWidth: 1, borderRadius: 17, padding: 14, flexDirection: "row", alignItems: "center", gap: 11 },
  privacyStripCopy: { flex: 1, gap: 3 },
  privacyStripTitle: { fontSize: 12, fontWeight: "800" },
  privacyStripText: { fontSize: 11, lineHeight: 15 },
  pressed: { opacity: 0.68 },
});
