import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { IconButton, OutlineButton, Pill, PrimaryButton, SectionHeader } from "@/components/focus-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useFocus, type FocusMode } from "@/lib/focus-state";
import { formatDuration, formatMinutes, getRemainingSeconds } from "@/lib/focus-utils";

const DURATION_OPTIONS = [25, 45, 60, 90, 120];
const SHORT_FORM_TARGETS = ["Instagram Reels", "YouTube Shorts", "TikTok", "Reddit"];

export default function FocusScreen() {
  const colors = useColors();
  const router = useRouter();
  const { modes, sessions, selectedModeId, startSession, endSession, addCustomMode } = useFocus();
  const [selectedId, setSelectedId] = useState(selectedModeId);
  const [duration, setDuration] = useState<number | null>(null);
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const activeSession = sessions.find((session) => session.status === "active");
  const lastSession = sessions[0];
  const selectedMode = useMemo(() => modes.find((mode) => mode.id === selectedId) ?? modes[0], [modes, selectedId]);
  const activeMode = modes.find((mode) => mode.id === activeSession?.modeId) ?? selectedMode;
  const [remaining, setRemaining] = useState(activeSession ? getRemainingSeconds(activeSession.startedAt, activeSession.durationSeconds) : 0);

  useEffect(() => {
    if (!activeSession) return;
    const tick = () => setRemaining(getRemainingSeconds(activeSession.startedAt, activeSession.durationSeconds));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  const startSelected = () => startSession(selectedMode.id, duration ?? selectedMode.durationMinutes);

  const saveCustomMode = () => {
    const name = customName.trim() || "My focus mode";
    addCustomMode({
      name,
      description: "Your personal environment for intentional work.",
      durationMinutes: duration ?? 45,
      blocked: SHORT_FORM_TARGETS.slice(0, 3),
      allowed: ["Choose your exceptions"],
      strictness: "Moderate",
      grayscale: false,
      dnd: true,
      accent: "#9CC4C0",
    });
    setCustomName("");
    setCustomOpen(false);
  };

  return (
    <ScreenContainer containerClassName="bg-background" className="px-5 pt-4">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>FOCUS</Text>
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>Choose your environment</Text>
          </View>
          <IconButton name="tune" label="Focus settings" onPress={() => router.push("/(tabs)/more")} />
        </View>

        {activeSession ? (
          <View style={[styles.activeSessionCard, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
            <View style={styles.activeHeader}>
              <View style={styles.activeHeaderCopy}><View style={styles.activeLabelRow}><View style={[styles.liveDot, { backgroundColor: colors.primary }]} /><Text style={[styles.eyebrow, { color: colors.primary }]}>ACTIVE SESSION</Text></View><Text style={[styles.activeModeName, { color: colors.foreground }]}>{activeSession.modeName}</Text></View>
              <Pill active>Protected</Pill>
            </View>
            <Text style={[styles.timer, { color: colors.foreground }]}>{formatDuration(remaining)}</Text>
            <Text style={[styles.timerCaption, { color: colors.muted }]}>The clock uses your start time, so it stays accurate when the app is backgrounded.</Text>
            <View style={styles.activeRuleRow}><MaterialIcons name="block" size={17} color={colors.primary} /><Text style={[styles.activeRuleText, { color: colors.muted }]}>{activeMode.blocked.length} distraction groups restricted</Text><View style={styles.flexSpacer} /><Text style={[styles.activeRuleText, { color: colors.muted }]}>{selectedMode.strictness}</Text></View>
            <OutlineButton label="End session" onPress={() => endSession(remaining <= 0 ? "completed" : "ended")} icon="stop-circle" />
          </View>
        ) : lastSession && lastSession.status !== "active" ? (
          <View style={[styles.completionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.completionIcon, { backgroundColor: "rgba(143,224,181,0.16)" }]}><MaterialIcons name="check" size={23} color={colors.primary} /></View>
            <View style={styles.completionCopy}><Text style={[styles.eyebrow, { color: colors.primary }]}>SESSION {lastSession.status === "completed" ? "COMPLETE" : "ENDED"}</Text><Text style={[styles.completionTitle, { color: colors.foreground }]}>{lastSession.modeName} · {formatMinutes(Math.round(lastSession.durationSeconds / 60))}</Text><Text style={[styles.completionText, { color: colors.muted }]}>{lastSession.status === "completed" ? "A clear block of time, kept for what you chose." : "Your session ended early. Your history stays descriptive, not judgmental."}</Text></View>
            <Pressable onPress={() => router.push("/(tabs)/stats")} style={({ pressed }) => [styles.smallAction, pressed && styles.pressed]}><Text style={[styles.smallActionText, { color: colors.primary }]}>Review stats</Text><MaterialIcons name="arrow-forward" size={15} color={colors.primary} /></Pressable>
          </View>
        ) : null}

        {!activeSession ? (
          <>
            <SectionHeader eyebrow="MODE LIBRARY" title="Saved environments" action="How it works" onAction={() => router.push("/(tabs)/more")} />
            <View style={styles.modeGrid}>
              {modes.map((mode) => {
                const isSelected = mode.id === selectedMode.id;
                return (
                  <Pressable key={mode.id} onPress={() => { setSelectedId(mode.id); setDuration(null); }} style={({ pressed }) => [styles.modeCard, { backgroundColor: isSelected ? "rgba(143,224,181,0.08)" : colors.surface, borderColor: isSelected ? colors.primary : colors.border }, pressed && styles.pressed]}>
                    <View style={styles.modeCardTop}><View style={[styles.modeIcon, { backgroundColor: `${mode.accent}22` }]}><MaterialIcons name={mode.type === "build" ? "construction" : mode.type === "deep-work" ? "center-focus-strong" : mode.type === "read" ? "menu-book" : mode.type === "custom" ? "tune" : "school"} size={19} color={mode.accent} /></View>{isSelected ? <MaterialIcons name="check-circle" size={19} color={colors.primary} /> : <MaterialIcons name="radio-button-unchecked" size={19} color={colors.muted} />}</View>
                    <Text style={[styles.modeName, { color: colors.foreground }]}>{mode.name}</Text>
                    <Text style={[styles.modeDescription, { color: colors.muted }]} numberOfLines={2}>{mode.description}</Text>
                    <View style={styles.modeMetaRow}><Pill>{formatMinutes(mode.durationMinutes)}</Pill><Text style={[styles.modeMeta, { color: colors.muted }]}>{mode.blocked.length} blocked</Text></View>
                  </Pressable>
                );
              })}
            </View>

            {customOpen ? (
              <View style={[styles.customPanel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.customTitle, { color: colors.foreground }]}>Create a custom mode</Text>
                <Text style={[styles.customText, { color: colors.muted }]}>Start with a name. You can refine targets later in More.</Text>
                <TextInput value={customName} onChangeText={setCustomName} placeholder="e.g. Writing sprint" placeholderTextColor={colors.muted} returnKeyType="done" style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]} />
                <View style={styles.customActions}><OutlineButton label="Cancel" onPress={() => setCustomOpen(false)} /><View style={styles.flexSpacer} /><PrimaryButton label="Save mode" onPress={saveCustomMode} icon="check" /></View>
              </View>
            ) : (
              <Pressable onPress={() => setCustomOpen(true)} style={({ pressed }) => [styles.createRow, { borderColor: colors.border }, pressed && styles.pressed]}><View style={[styles.plusCircle, { borderColor: colors.primary }]}><MaterialIcons name="add" size={20} color={colors.primary} /></View><View style={styles.createCopy}><Text style={[styles.createTitle, { color: colors.foreground }]}>Create custom mode</Text><Text style={[styles.createText, { color: colors.muted }]}>Define your own rules for a repeatable context.</Text></View><MaterialIcons name="chevron-right" size={20} color={colors.muted} /></Pressable>
            )}

            <View style={[styles.previewPanel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.previewHeader}><View><Text style={[styles.eyebrow, { color: colors.primary }]}>BEFORE YOU START</Text><Text style={[styles.previewTitle, { color: colors.foreground }]}>{selectedMode.name} preview</Text></View><MaterialIcons name="visibility" size={20} color={colors.muted} /></View>
              <Text style={[styles.previewDescription, { color: colors.muted }]}>{selectedMode.description}</Text>
              <View style={styles.previewSection}><Text style={[styles.previewLabel, { color: colors.muted }]}>RESTRICTED</Text><View style={styles.chipWrap}>{selectedMode.blocked.map((target) => <Pill key={target}>{target}</Pill>)}</View></View>
              <View style={styles.previewSection}><Text style={[styles.previewLabel, { color: colors.muted }]}>STAYS AVAILABLE</Text><View style={styles.chipWrap}>{selectedMode.allowed.map((target) => <Pill key={target} active>{target}</Pill>)}</View></View>
              <View style={styles.durationSection}><Text style={[styles.previewLabel, { color: colors.muted }]}>DURATION</Text><View style={styles.durationRow}>{DURATION_OPTIONS.map((option) => <Pill key={option} active={(duration ?? selectedMode.durationMinutes) === option} onPress={() => setDuration(option)}>{formatMinutes(option)}</Pill>)}</View></View>
              <View style={[styles.behaviorRow, { borderTopColor: colors.border }]}><View style={styles.behaviorItem}><MaterialIcons name="timer" size={16} color={colors.primary} /><Text style={[styles.behaviorText, { color: colors.muted }]}>{selectedMode.strictness} unlock</Text></View><View style={styles.behaviorItem}><MaterialIcons name={selectedMode.grayscale ? "contrast" : "notifications-off"} size={16} color={colors.primary} /><Text style={[styles.behaviorText, { color: colors.muted }]}>{selectedMode.grayscale ? "Grayscale" : "DND on"}</Text></View></View>
              <PrimaryButton label={`Start ${selectedMode.name}`} onPress={startSelected} icon="play-arrow" />
            </View>
          </>
        ) : (
          <View style={styles.activeGuidance}><MaterialIcons name="info-outline" size={18} color={colors.primary} /><Text style={[styles.guidanceText, { color: colors.muted }]}>Keep this screen quiet. Your allowed tools remain available while restrictions are active.</Text></View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 34, gap: 21 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  eyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  screenTitle: { fontSize: 25, fontWeight: "800", letterSpacing: -0.7, marginTop: 5, maxWidth: 278 },
  activeSessionCard: { borderWidth: 1, borderRadius: 24, padding: 21, gap: 15 },
  activeHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  activeHeaderCopy: { gap: 5 },
  activeLabelRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  liveDot: { width: 8, height: 8, borderRadius: 4 },
  activeModeName: { fontSize: 22, fontWeight: "800" },
  timer: { fontSize: 58, lineHeight: 66, fontWeight: "300", letterSpacing: -2 },
  timerCaption: { fontSize: 12, lineHeight: 17, maxWidth: 300 },
  activeRuleRow: { flexDirection: "row", alignItems: "center", gap: 7, paddingVertical: 3 },
  activeRuleText: { fontSize: 12, fontWeight: "600" },
  flexSpacer: { flex: 1 },
  completionCard: { borderWidth: 1, borderRadius: 21, padding: 17, flexDirection: "row", alignItems: "flex-start", gap: 12 },
  completionIcon: { width: 39, height: 39, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  completionCopy: { flex: 1, gap: 4 },
  completionTitle: { fontSize: 16, fontWeight: "800", marginTop: 1 },
  completionText: { fontSize: 12, lineHeight: 17 },
  smallAction: { flexDirection: "row", alignItems: "center", gap: 4, position: "absolute", right: 15, bottom: 15 },
  smallActionText: { fontSize: 11, fontWeight: "800" },
  modeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  modeCard: { width: "48.3%", minHeight: 166, borderWidth: 1, borderRadius: 18, padding: 14, gap: 9 },
  modeCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 1 },
  modeIcon: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  modeName: { fontSize: 15, fontWeight: "800" },
  modeDescription: { fontSize: 11, lineHeight: 15, minHeight: 30 },
  modeMetaRow: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: "auto" },
  modeMeta: { fontSize: 10, fontWeight: "700" },
  customPanel: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 12 },
  customTitle: { fontSize: 17, fontWeight: "800" },
  customText: { fontSize: 12, lineHeight: 17 },
  input: { minHeight: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 13, fontSize: 14 },
  customActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  createRow: { borderWidth: 1, borderStyle: "dashed", borderRadius: 17, padding: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  plusCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  createCopy: { flex: 1, gap: 3 },
  createTitle: { fontSize: 13, fontWeight: "800" },
  createText: { fontSize: 11, lineHeight: 15 },
  previewPanel: { borderWidth: 1, borderRadius: 22, padding: 18, gap: 15 },
  previewHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  previewTitle: { fontSize: 21, fontWeight: "800", marginTop: 4 },
  previewDescription: { fontSize: 13, lineHeight: 18, marginTop: -5 },
  previewSection: { gap: 8 },
  previewLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  durationSection: { gap: 8 },
  durationRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  behaviorRow: { borderTopWidth: 1, paddingTop: 14, flexDirection: "row", gap: 20 },
  behaviorItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  behaviorText: { fontSize: 11, fontWeight: "700" },
  activeGuidance: { flexDirection: "row", alignItems: "flex-start", gap: 9, padding: 14, borderRadius: 15 },
  guidanceText: { flex: 1, fontSize: 12, lineHeight: 17 },
  pressed: { opacity: 0.68 },
});
