import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Pill, SectionHeader } from "@/components/focus-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useFocus } from "@/lib/focus-state";
import { formatMinutes } from "@/lib/focus-utils";

const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

export default function StatsScreen() {
  const colors = useColors();
  const { sessions, weeklyMinutes, dailyFocusMinutes } = useFocus();
  const [range, setRange] = useState<"week" | "today">("week");
  const totalWeekMinutes = weeklyMinutes.reduce((sum, value) => sum + value, 0);
  const maxValue = Math.max(...weeklyMinutes, 1);
  const completedSessions = sessions.filter((session) => session.status === "completed");
  const mostUsedMode = useMemo(() => {
    const counts = completedSessions.reduce<Record<string, number>>((acc, session) => {
      acc[session.modeName] = (acc[session.modeName] ?? 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "No mode yet";
  }, [completedSessions]);

  return (
    <ScreenContainer containerClassName="bg-background" className="px-5 pt-4">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}><View><Text style={[styles.eyebrow, { color: colors.primary }]}>AWARENESS</Text><Text style={[styles.screenTitle, { color: colors.foreground }]}>Your attention, in context</Text></View><MaterialIcons name="insights" size={24} color={colors.primary} /></View>

        <View style={[styles.rangeSwitch, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable onPress={() => setRange("week")} style={[styles.rangeOption, range === "week" && { backgroundColor: colors.background }]}><Text style={[styles.rangeText, { color: range === "week" ? colors.foreground : colors.muted }]}>This week</Text></Pressable>
          <Pressable onPress={() => setRange("today")} style={[styles.rangeOption, range === "today" && { backgroundColor: colors.background }]}><Text style={[styles.rangeText, { color: range === "today" ? colors.foreground : colors.muted }]}>Today</Text></Pressable>
        </View>

        <View style={[styles.heroStat, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.heroStatTop}><View><Text style={[styles.heroStatLabel, { color: colors.muted }]}>{range === "week" ? "FOCUS THIS WEEK" : "FOCUS TODAY"}</Text><Text style={[styles.heroStatValue, { color: colors.foreground }]}>{formatMinutes(range === "week" ? totalWeekMinutes : dailyFocusMinutes)}</Text></View><View style={[styles.statIcon, { backgroundColor: "rgba(143,224,181,0.13)" }]}><MaterialIcons name="center-focus-strong" size={22} color={colors.primary} /></View></View>
          <Text style={[styles.heroStatNote, { color: colors.muted }]}>{completedSessions.length ? `${completedSessions.length} completed session${completedSessions.length === 1 ? "" : "s"} recorded locally.` : "Complete a session to start building a useful picture of your attention."}</Text>
          <View style={styles.chartRow}>{weeklyMinutes.map((value, index) => <View key={`${DAY_LABELS[index]}-${index}`} style={styles.chartColumn}><View style={styles.chartTrack}><View style={[styles.chartBar, { height: `${Math.max(8, (value / maxValue) * 100)}%`, backgroundColor: value ? colors.primary : colors.border }]} /></View><Text style={[styles.chartLabel, { color: colors.muted }]}>{DAY_LABELS[index]}</Text></View>)}</View>
        </View>

        <SectionHeader eyebrow="DEFINITIONS" title="Numbers with meaning" />
        <View style={styles.definitionsGrid}>
          {[{ label: "Focus duration", text: "Time in completed focus sessions.", icon: "timer", color: colors.primary }, { label: "Screen time", text: "Device usage, when access is available.", icon: "smartphone", color: "#A7B7FF" }, { label: "Distraction time", text: "Time spent on restricted targets.", icon: "visibility-off", color: "#F0C27B" }].map((item) => <View key={item.label} style={[styles.definitionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><MaterialIcons name={item.icon as keyof typeof MaterialIcons.glyphMap} size={18} color={item.color} /><Text style={[styles.definitionLabel, { color: colors.foreground }]}>{item.label}</Text><Text style={[styles.definitionText, { color: colors.muted }]}>{item.text}</Text></View>)}
        </View>

        <SectionHeader eyebrow="PATTERNS" title="What stands out" />
        <View style={[styles.insightCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.insightIcon, { backgroundColor: "rgba(240,194,123,0.13)" }]}><MaterialIcons name="lightbulb-outline" size={19} color="#F0C27B" /></View>
          <View style={styles.insightCopy}><Text style={[styles.insightTitle, { color: colors.foreground }]}>{completedSessions.length ? `${mostUsedMode} is your most-used mode.` : "Your first pattern starts with one session."}</Text><Text style={[styles.insightText, { color: colors.muted }]}>{completedSessions.length ? "Keep the environment that supports your work, and change one variable at a time." : "Focus OS keeps the view descriptive. There is no score to chase and no streak to protect."}</Text></View>
        </View>
        <View style={[styles.localNote, { borderColor: colors.border }]}><MaterialIcons name="lock-outline" size={17} color={colors.primary} /><Text style={[styles.localNoteText, { color: colors.muted }]}>These insights are computed from local session history. Cloud sync is not enabled.</Text></View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 34, gap: 21 },
  headerRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  eyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  screenTitle: { fontSize: 27, fontWeight: "800", letterSpacing: -0.7, marginTop: 5, maxWidth: 290 },
  rangeSwitch: { borderWidth: 1, borderRadius: 15, padding: 4, flexDirection: "row", gap: 4 },
  rangeOption: { flex: 1, minHeight: 35, alignItems: "center", justifyContent: "center", borderRadius: 11 },
  rangeText: { fontSize: 12, fontWeight: "800" },
  heroStat: { borderWidth: 1, borderRadius: 23, padding: 18, gap: 10 },
  heroStatTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  heroStatLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  heroStatValue: { fontSize: 40, lineHeight: 46, fontWeight: "300", letterSpacing: -1.3, marginTop: 5 },
  statIcon: { width: 44, height: 44, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  heroStatNote: { fontSize: 12, lineHeight: 17, maxWidth: 300 },
  chartRow: { height: 129, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingTop: 14 },
  chartColumn: { alignItems: "center", justifyContent: "flex-end", gap: 7, width: 27, height: "100%" },
  chartTrack: { width: 17, flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(43,57,53,0.32)", borderRadius: 10, overflow: "hidden" },
  chartBar: { width: "100%", borderRadius: 10 },
  chartLabel: { fontSize: 10, fontWeight: "800" },
  definitionsGrid: { flexDirection: "row", gap: 8 },
  definitionCard: { flex: 1, borderWidth: 1, borderRadius: 17, padding: 12, minHeight: 124, gap: 10 },
  definitionLabel: { fontSize: 12, fontWeight: "800", lineHeight: 16 },
  definitionText: { fontSize: 10, lineHeight: 14 },
  insightCard: { borderWidth: 1, borderRadius: 19, padding: 15, flexDirection: "row", gap: 12 },
  insightIcon: { width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  insightCopy: { flex: 1, gap: 4 },
  insightTitle: { fontSize: 14, fontWeight: "800" },
  insightText: { fontSize: 12, lineHeight: 17 },
  localNote: { borderWidth: 1, borderRadius: 15, padding: 13, flexDirection: "row", gap: 9, alignItems: "center" },
  localNoteText: { fontSize: 11, lineHeight: 15, flex: 1 },
});
