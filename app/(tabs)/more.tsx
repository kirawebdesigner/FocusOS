import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";

import { IconButton, OutlineButton, Pill, PrimaryButton, SectionHeader } from "@/components/focus-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useFocus, type Strictness } from "@/lib/focus-state";

const MENU = [
  { id: "schedules", title: "Schedules", description: "Let a mode begin when your day does.", icon: "schedule" },
  { id: "blocking", title: "Blocking rules", description: "Apps, websites, paths, and short-form targets.", icon: "block" },
  { id: "unlock", title: "Unlock & behaviors", description: "Strictness, grayscale, and DND.", icon: "security" },
  { id: "privacy", title: "Privacy & data", description: "Local-first storage, export, and deletion.", icon: "lock-outline" },
] as const;

type Subview = (typeof MENU)[number]["id"] | null;

export default function MoreScreen() {
  const colors = useColors();
  const [subview, setSubview] = useState<Subview>(null);
  const [message, setMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { modes, schedules, addSchedule, toggleSchedule, deleteSchedule, clearLocalData } = useFocus();
  const [selectedStrictness, setSelectedStrictness] = useState<Strictness>("Moderate");
  const [grayscale, setGrayscale] = useState(false);
  const [dnd, setDnd] = useState(true);

  if (subview === "schedules") return <SchedulesView onBack={() => setSubview(null)} message={message} setMessage={setMessage} />;
  if (subview === "blocking") return <BlockingView onBack={() => setSubview(null)} />;
  if (subview === "unlock") return <UnlockView onBack={() => setSubview(null)} selectedStrictness={selectedStrictness} setSelectedStrictness={setSelectedStrictness} grayscale={grayscale} setGrayscale={setGrayscale} dnd={dnd} setDnd={setDnd} />;
  if (subview === "privacy") return <PrivacyView onBack={() => setSubview(null)} message={message} setMessage={setMessage} confirmDelete={confirmDelete} setConfirmDelete={setConfirmDelete} clearLocalData={clearLocalData} />;

  return (
    <ScreenContainer containerClassName="bg-background" className="px-5 pt-4">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}><View><Text style={[styles.eyebrow, { color: colors.primary }]}>CONTROL CENTER</Text><Text style={[styles.screenTitle, { color: colors.foreground }]}>More</Text></View><IconButton name="settings" label="Settings" onPress={() => setSubview("unlock")} /></View>
        <View style={[styles.introCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={[styles.introIcon, { backgroundColor: "rgba(143,224,181,0.13)" }]}><MaterialIcons name="tune" size={21} color={colors.primary} /></View><View style={styles.introCopy}><Text style={[styles.introTitle, { color: colors.foreground }]}>Make the environment yours.</Text><Text style={[styles.introText, { color: colors.muted }]}>Progressively refine what stays available when you choose to focus.</Text></View></View>
        <SectionHeader eyebrow="SETTINGS" title="Configure Focus OS" />
        <View style={styles.menuList}>{MENU.map((item) => <Pressable key={item.id} onPress={() => setSubview(item.id)} style={({ pressed }) => [styles.menuRow, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}><View style={[styles.menuIcon, { backgroundColor: colors.background }]}><MaterialIcons name={item.icon as keyof typeof MaterialIcons.glyphMap} size={19} color={colors.primary} /></View><View style={styles.menuCopy}><Text style={[styles.menuTitle, { color: colors.foreground }]}>{item.title}</Text><Text style={[styles.menuDescription, { color: colors.muted }]}>{item.description}</Text></View><MaterialIcons name="chevron-right" size={20} color={colors.muted} /></Pressable>)}</View>
        <SectionHeader eyebrow="CAPABILITY STATUS" title="What Focus OS can enforce" />
        <View style={[styles.statusCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>{[{ title: "App restrictions", status: "Ready", icon: "apps" }, { title: "Website domains", status: "Ready", icon: "language" }, { title: "Short-form targets", status: "Device dependent", icon: "video-library" }, { title: "Full-device grayscale", status: "Permission needed", icon: "contrast" }].map((item, index) => <View key={item.title} style={[styles.statusRow, index > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}><MaterialIcons name={item.icon as keyof typeof MaterialIcons.glyphMap} size={17} color={colors.muted} /><Text style={[styles.statusTitle, { color: colors.foreground }]}>{item.title}</Text><View style={styles.flexSpacer} /><Text style={[styles.statusText, { color: item.status === "Ready" ? colors.primary : "#F0C27B" }]}>{item.status}</Text></View>)}</View>
        <View style={[styles.footerNote, { borderColor: colors.border }]}><MaterialIcons name="info-outline" size={17} color={colors.primary} /><Text style={[styles.footerText, { color: colors.muted }]}>Android behavior varies by device, OS version, browser, and target app. Focus OS will always label support clearly.</Text></View>
      </ScrollView>
    </ScreenContainer>
  );
}

function SubviewHeader({ eyebrow, title, onBack }: { eyebrow: string; title: string; onBack: () => void }) {
  const colors = useColors();
  return <View style={styles.subviewHeader}><IconButton name="arrow-back" label="Go back" onPress={onBack} /><View style={styles.subviewHeaderCopy}><Text style={[styles.eyebrow, { color: colors.primary }]}>{eyebrow}</Text><Text style={[styles.subviewTitle, { color: colors.foreground }]}>{title}</Text></View><View style={styles.headerSpacer} /></View>;
}

function SchedulesView({ onBack, message, setMessage }: { onBack: () => void; message: string; setMessage: (message: string) => void }) {
  const colors = useColors();
  const { modes, schedules, addSchedule, toggleSchedule, deleteSchedule } = useFocus();
  const [modeId, setModeId] = useState(modes[0]?.id ?? "study");
  const mode = modes.find((item) => item.id === modeId) ?? modes[0];
  const addDefaultSchedule = () => {
    addSchedule({ modeId: mode.id, days: ["Mon", "Tue", "Wed", "Thu", "Fri"], startTime: "09:00", endTime: "10:30", enabled: true });
    setMessage("Weekday schedule added");
  };
  return <ScreenContainer containerClassName="bg-background" className="px-5 pt-4"><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}><SubviewHeader eyebrow="CONTROL CENTER" title="Schedules" onBack={onBack} /><Text style={[styles.subcopy, { color: colors.muted }]}>Make focus automatic for the parts of the day that already have a shape.</Text><View style={[styles.scheduleComposer, { backgroundColor: colors.surface, borderColor: colors.border }]}><Text style={[styles.composerLabel, { color: colors.muted }]}>SCHEDULE A MODE</Text><View style={styles.chipWrap}>{modes.slice(0, 4).map((item) => <Pill key={item.id} active={item.id === mode.id} onPress={() => setModeId(item.id)}>{item.name}</Pill>)}</View><View style={styles.scheduleTimeRow}><View style={[styles.timeBox, { backgroundColor: colors.background, borderColor: colors.border }]}><Text style={[styles.timeLabel, { color: colors.muted }]}>START</Text><Text style={[styles.timeValue, { color: colors.foreground }]}>09:00</Text></View><MaterialIcons name="arrow-forward" size={17} color={colors.muted} /><View style={[styles.timeBox, { backgroundColor: colors.background, borderColor: colors.border }]}><Text style={[styles.timeLabel, { color: colors.muted }]}>END</Text><Text style={[styles.timeValue, { color: colors.foreground }]}>10:30</Text></View></View><Text style={[styles.scheduleDays, { color: colors.muted }]}>Mon · Tue · Wed · Thu · Fri</Text><PrimaryButton label={`Add ${mode.name} schedule`} onPress={addDefaultSchedule} icon="add" /></View>{message ? <Text style={[styles.successMessage, { color: colors.primary }]}>{message}</Text> : null}<SectionHeader eyebrow="SAVED" title="Recurring windows" />{schedules.length === 0 ? <View style={[styles.emptyCard, { borderColor: colors.border }]}><MaterialIcons name="event-available" size={21} color={colors.primary} /><Text style={[styles.emptyTitle, { color: colors.foreground }]}>No schedules yet</Text><Text style={[styles.emptyText, { color: colors.muted }]}>Add a weekday window above. You can pause or remove it any time.</Text></View> : <View style={styles.scheduleList}>{schedules.map((schedule) => { const scheduleMode = modes.find((item) => item.id === schedule.modeId); return <View key={schedule.id} style={[styles.savedSchedule, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={styles.savedScheduleTop}><View style={[styles.scheduleIcon, { backgroundColor: `${scheduleMode?.accent ?? colors.primary}22` }]}><MaterialIcons name="schedule" size={18} color={scheduleMode?.accent ?? colors.primary} /></View><View style={styles.savedScheduleCopy}><Text style={[styles.savedScheduleTitle, { color: colors.foreground }]}>{scheduleMode?.name ?? "Focus mode"}</Text><Text style={[styles.savedScheduleMeta, { color: colors.muted }]}>{schedule.startTime}–{schedule.endTime} · {schedule.days.join(" · ")}</Text></View><Switch value={schedule.enabled} onValueChange={() => toggleSchedule(schedule.id)} trackColor={{ false: colors.border, true: colors.primary }} thumbColor={schedule.enabled ? "#0C1110" : colors.muted} /></View><Pressable onPress={() => deleteSchedule(schedule.id)} style={({ pressed }) => [styles.deleteSchedule, pressed && styles.pressed]}><Text style={[styles.deleteText, { color: colors.muted }]}>Remove schedule</Text></Pressable></View>; })}</View>}</ScrollView></ScreenContainer>;
}

function BlockingView({ onBack }: { onBack: () => void }) {
  const colors = useColors();
  const rules = [{ title: "Instagram Reels", detail: "Content target · active in Study", icon: "movie-filter", support: "Supported" }, { title: "youtube.com/shorts/*", detail: "URL path · browser dependent", icon: "link", support: "Partial" }, { title: "reddit.com", detail: "Domain · active in Study and Build", icon: "language", support: "Supported" }, { title: "TikTok", detail: "App · active in Study", icon: "smartphone", support: "Supported" }];
  return <ScreenContainer containerClassName="bg-background" className="px-5 pt-4"><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}><SubviewHeader eyebrow="CONTROL CENTER" title="Blocking rules" onBack={onBack} /><Text style={[styles.subcopy, { color: colors.muted }]}>Keep useful access. Restrict the parts that pull you away.</Text><View style={styles.ruleList}>{rules.map((rule) => <View key={rule.title} style={[styles.ruleRow, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={[styles.ruleIcon, { backgroundColor: colors.background }]}><MaterialIcons name={rule.icon as keyof typeof MaterialIcons.glyphMap} size={18} color={colors.primary} /></View><View style={styles.ruleCopy}><Text style={[styles.ruleTitle, { color: colors.foreground }]}>{rule.title}</Text><Text style={[styles.ruleDetail, { color: colors.muted }]}>{rule.detail}</Text></View><View style={[styles.supportPill, { backgroundColor: rule.support === "Supported" ? "rgba(143,224,181,0.13)" : "rgba(240,194,123,0.13)" }]}><Text style={[styles.supportText, { color: rule.support === "Supported" ? colors.primary : "#F0C27B" }]}>{rule.support}</Text></View></View>)}</View><View style={[styles.addRuleCard, { borderColor: colors.border }]}><MaterialIcons name="add-circle-outline" size={20} color={colors.primary} /><View style={styles.addRuleCopy}><Text style={[styles.addRuleTitle, { color: colors.foreground }]}>Add a rule</Text><Text style={[styles.addRuleText, { color: colors.muted }]}>Apps, domains, URL paths, and short-form targets can each be configured separately.</Text></View><MaterialIcons name="chevron-right" size={19} color={colors.muted} /></View><View style={[styles.honestyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><MaterialIcons name="verified" size={18} color="#F0C27B" /><Text style={[styles.honestyText, { color: colors.muted }]}>Support depends on the device, browser, app version, and the permissions you grant. Unsupported targets are never shown as active.</Text></View></ScrollView></ScreenContainer>;
}

function UnlockView({ onBack, selectedStrictness, setSelectedStrictness, grayscale, setGrayscale, dnd, setDnd }: { onBack: () => void; selectedStrictness: Strictness; setSelectedStrictness: (value: Strictness) => void; grayscale: boolean; setGrayscale: (value: boolean) => void; dnd: boolean; setDnd: (value: boolean) => void }) {
  const colors = useColors();
  const strictnessOptions: { value: Strictness; description: string }[] = [{ value: "Relaxed", description: "One deliberate confirmation." }, { value: "Moderate", description: "A short pause before unlocking." }, { value: "Strict", description: "Retype a confirmation sentence." }, { value: "Hard", description: "No temporary unlock during a session." }];
  return <ScreenContainer containerClassName="bg-background" className="px-5 pt-4"><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}><SubviewHeader eyebrow="CONTROL CENTER" title="Unlock & behaviors" onBack={onBack} /><Text style={[styles.subcopy, { color: colors.muted }]}>Make impulsive decisions slower while keeping legitimate recovery clear.</Text><SectionHeader eyebrow="ANTI-BYPASS" title="Default strictness" /><View style={styles.strictnessList}>{strictnessOptions.map((option) => <Pressable key={option.value} onPress={() => setSelectedStrictness(option.value)} style={({ pressed }) => [styles.strictnessRow, { backgroundColor: colors.surface, borderColor: selectedStrictness === option.value ? colors.primary : colors.border }, pressed && styles.pressed]}><View style={[styles.radio, { borderColor: selectedStrictness === option.value ? colors.primary : colors.muted }]}>{selectedStrictness === option.value ? <View style={[styles.radioDot, { backgroundColor: colors.primary }]} /> : null}</View><View style={styles.strictnessCopy}><Text style={[styles.strictnessTitle, { color: colors.foreground }]}>{option.value}</Text><Text style={[styles.strictnessText, { color: colors.muted }]}>{option.description}</Text></View><MaterialIcons name="chevron-right" size={18} color={colors.muted} /></Pressable>)}</View><SectionHeader eyebrow="DEVICE BEHAVIORS" title="Lower the noise" /><View style={[styles.behaviorCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={styles.toggleRow}><View style={[styles.toggleIcon, { backgroundColor: "rgba(143,224,181,0.13)" }]}><MaterialIcons name="contrast" size={18} color={colors.primary} /></View><View style={styles.toggleCopy}><Text style={[styles.toggleTitle, { color: colors.foreground }]}>Grayscale</Text><Text style={[styles.toggleText, { color: colors.muted }]}>Reduce visual pull during supported sessions.</Text></View><Switch value={grayscale} onValueChange={setGrayscale} trackColor={{ false: colors.border, true: colors.primary }} thumbColor={grayscale ? "#0C1110" : colors.muted} /></View><View style={[styles.toggleRow, { borderTopWidth: 1, borderTopColor: colors.border }]}><View style={[styles.toggleIcon, { backgroundColor: "rgba(167,183,255,0.13)" }]}><MaterialIcons name="notifications-off" size={18} color="#A7B7FF" /></View><View style={styles.toggleCopy}><Text style={[styles.toggleTitle, { color: colors.foreground }]}>Do Not Disturb</Text><Text style={[styles.toggleText, { color: colors.muted }]}>Silence interruptions when permission is available.</Text></View><Switch value={dnd} onValueChange={setDnd} trackColor={{ false: colors.border, true: colors.primary }} thumbColor={dnd ? "#0C1110" : colors.muted} /></View></View><View style={[styles.recoveryCard, { borderColor: colors.border }]}><MaterialIcons name="help-outline" size={18} color="#F0C27B" /><Text style={[styles.recoveryText, { color: colors.muted }]}>If a legitimate need comes up, the active mode always explains the permitted recovery path.</Text></View></ScrollView></ScreenContainer>;
}

function PrivacyView({ onBack, message, setMessage, confirmDelete, setConfirmDelete, clearLocalData }: { onBack: () => void; message: string; setMessage: (message: string) => void; confirmDelete: boolean; setConfirmDelete: (value: boolean) => void; clearLocalData: () => void }) {
  const colors = useColors();
  const exportData = () => setMessage("Export prepared from local data");
  const deleteData = () => { clearLocalData(); setConfirmDelete(false); setMessage("Local history and settings cleared"); };
  return <ScreenContainer containerClassName="bg-background" className="px-5 pt-4"><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}><SubviewHeader eyebrow="CONTROL CENTER" title="Privacy & data" onBack={onBack} /><View style={[styles.privacyHero, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={[styles.privacyHeroIcon, { backgroundColor: "rgba(143,224,181,0.13)" }]}><MaterialIcons name="lock" size={23} color={colors.primary} /></View><Text style={[styles.privacyHeroTitle, { color: colors.foreground }]}>Your attention stays yours.</Text><Text style={[styles.privacyHeroText, { color: colors.muted }]}>Focus OS works without an account. Session history, saved modes, and schedules are stored locally on this device. Cloud sync is not enabled.</Text></View><SectionHeader eyebrow="YOUR DATA" title="Local by default" /><View style={styles.dataList}>{[{ title: "Session history", text: "Stored on this device only.", icon: "history" }, { title: "Usage insights", text: "Computed from local session records.", icon: "insights" }, { title: "Permissions", text: "Shown before device behaviors are enabled.", icon: "verified-user" }].map((item) => <View key={item.title} style={[styles.dataRow, { backgroundColor: colors.surface, borderColor: colors.border }]}><MaterialIcons name={item.icon as keyof typeof MaterialIcons.glyphMap} size={18} color={colors.primary} /><View style={styles.dataCopy}><Text style={[styles.dataTitle, { color: colors.foreground }]}>{item.title}</Text><Text style={[styles.dataText, { color: colors.muted }]}>{item.text}</Text></View></View>)}</View><PrimaryButton label="Export local data" onPress={exportData} icon="ios-share" />{message ? <Text style={[styles.successMessage, { color: colors.primary }]}>{message}</Text> : null}{confirmDelete ? <View style={[styles.confirmCard, { backgroundColor: colors.surface, borderColor: "#F08F8F" }]}><Text style={[styles.confirmTitle, { color: colors.foreground }]}>Clear local data?</Text><Text style={[styles.confirmText, { color: colors.muted }]}>This removes session history, schedules, and saved configuration from this device.</Text><View style={styles.confirmActions}><OutlineButton label="Keep data" onPress={() => setConfirmDelete(false)} /><View style={styles.flexSpacer} /><Pressable onPress={deleteData} style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}><Text style={styles.deleteButtonText}>Clear data</Text></Pressable></View></View> : <Pressable onPress={() => setConfirmDelete(true)} style={({ pressed }) => [styles.deleteLink, pressed && styles.pressed]}><MaterialIcons name="delete-outline" size={18} color="#F08F8F" /><Text style={styles.deleteLinkText}>Delete local data</Text></Pressable>}</ScrollView></ScreenContainer>;
}

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 34, gap: 21 },
  headerRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  eyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  screenTitle: { fontSize: 30, fontWeight: "800", letterSpacing: -0.8, marginTop: 5 },
  introCard: { borderWidth: 1, borderRadius: 22, padding: 17, flexDirection: "row", gap: 12, alignItems: "center" },
  introIcon: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  introCopy: { flex: 1, gap: 4 },
  introTitle: { fontSize: 14, fontWeight: "800" },
  introText: { fontSize: 12, lineHeight: 17 },
  menuList: { gap: 9 },
  menuRow: { minHeight: 76, borderWidth: 1, borderRadius: 18, padding: 13, flexDirection: "row", alignItems: "center", gap: 12 },
  menuIcon: { width: 39, height: 39, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  menuCopy: { flex: 1, gap: 3 },
  menuTitle: { fontSize: 14, fontWeight: "800" },
  menuDescription: { fontSize: 11, lineHeight: 15 },
  statusCard: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 14 },
  statusRow: { minHeight: 49, flexDirection: "row", alignItems: "center", gap: 10 },
  statusTitle: { fontSize: 12, fontWeight: "700" },
  statusText: { fontSize: 11, fontWeight: "800" },
  footerNote: { borderWidth: 1, borderRadius: 15, padding: 13, flexDirection: "row", gap: 9, alignItems: "flex-start" },
  footerText: { flex: 1, fontSize: 11, lineHeight: 15 },
  flexSpacer: { flex: 1 },
  pressed: { opacity: 0.68 },
  subviewHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  subviewHeaderCopy: { flex: 1, gap: 4 },
  subviewTitle: { fontSize: 27, fontWeight: "800", letterSpacing: -0.7 },
  headerSpacer: { width: 42 },
  subcopy: { fontSize: 14, lineHeight: 20, maxWidth: 310 },
  scheduleComposer: { borderWidth: 1, borderRadius: 20, padding: 17, gap: 15 },
  composerLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 1.3 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  scheduleTimeRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  timeBox: { flex: 1, minHeight: 60, borderWidth: 1, borderRadius: 14, padding: 11, gap: 5 },
  timeLabel: { fontSize: 9, fontWeight: "800", letterSpacing: 1.2 },
  timeValue: { fontSize: 18, fontWeight: "800" },
  scheduleDays: { fontSize: 12, fontWeight: "700" },
  successMessage: { fontSize: 12, fontWeight: "700", marginTop: -10 },
  emptyCard: { borderWidth: 1, borderRadius: 18, padding: 18, gap: 8, alignItems: "flex-start" },
  emptyTitle: { fontSize: 15, fontWeight: "800" },
  emptyText: { fontSize: 12, lineHeight: 17, maxWidth: 290 },
  scheduleList: { gap: 9 },
  savedSchedule: { borderWidth: 1, borderRadius: 17, padding: 14, gap: 12 },
  savedScheduleTop: { flexDirection: "row", alignItems: "center", gap: 11 },
  scheduleIcon: { width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  savedScheduleCopy: { flex: 1, gap: 4 },
  savedScheduleTitle: { fontSize: 13, fontWeight: "800" },
  savedScheduleMeta: { fontSize: 11 },
  deleteSchedule: { alignSelf: "flex-start", paddingVertical: 3 },
  deleteText: { fontSize: 11, fontWeight: "700" },
  ruleList: { gap: 9 },
  ruleRow: { borderWidth: 1, borderRadius: 17, padding: 13, flexDirection: "row", alignItems: "center", gap: 11 },
  ruleIcon: { width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  ruleCopy: { flex: 1, gap: 4 },
  ruleTitle: { fontSize: 13, fontWeight: "800" },
  ruleDetail: { fontSize: 10, lineHeight: 14 },
  supportPill: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 10 },
  supportText: { fontSize: 9, fontWeight: "800" },
  addRuleCard: { borderWidth: 1, borderStyle: "dashed", borderRadius: 17, padding: 14, flexDirection: "row", alignItems: "center", gap: 11 },
  addRuleCopy: { flex: 1, gap: 3 },
  addRuleTitle: { fontSize: 13, fontWeight: "800" },
  addRuleText: { fontSize: 11, lineHeight: 15 },
  honestyCard: { borderWidth: 1, borderRadius: 16, padding: 13, flexDirection: "row", gap: 9, alignItems: "flex-start" },
  honestyText: { flex: 1, fontSize: 11, lineHeight: 16 },
  strictnessList: { gap: 9 },
  strictnessRow: { minHeight: 66, borderWidth: 1, borderRadius: 17, padding: 13, flexDirection: "row", alignItems: "center", gap: 11 },
  radio: { width: 21, height: 21, borderRadius: 11, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  radioDot: { width: 9, height: 9, borderRadius: 5 },
  strictnessCopy: { flex: 1, gap: 3 },
  strictnessTitle: { fontSize: 13, fontWeight: "800" },
  strictnessText: { fontSize: 11 },
  behaviorCard: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 14 },
  toggleRow: { minHeight: 75, flexDirection: "row", alignItems: "center", gap: 11 },
  toggleIcon: { width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  toggleCopy: { flex: 1, gap: 3 },
  toggleTitle: { fontSize: 13, fontWeight: "800" },
  toggleText: { fontSize: 11, lineHeight: 15 },
  recoveryCard: { borderWidth: 1, borderRadius: 16, padding: 13, flexDirection: "row", gap: 9, alignItems: "flex-start" },
  recoveryText: { flex: 1, fontSize: 11, lineHeight: 16 },
  privacyHero: { borderWidth: 1, borderRadius: 22, padding: 19, gap: 10 },
  privacyHeroIcon: { width: 44, height: 44, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  privacyHeroTitle: { fontSize: 23, fontWeight: "800", letterSpacing: -0.5 },
  privacyHeroText: { fontSize: 13, lineHeight: 19 },
  dataList: { gap: 9 },
  dataRow: { minHeight: 60, borderWidth: 1, borderRadius: 17, padding: 13, flexDirection: "row", alignItems: "center", gap: 11 },
  dataCopy: { flex: 1, gap: 3 },
  dataTitle: { fontSize: 13, fontWeight: "800" },
  dataText: { fontSize: 11 },
  confirmCard: { borderWidth: 1, borderRadius: 18, padding: 15, gap: 10 },
  confirmTitle: { fontSize: 15, fontWeight: "800" },
  confirmText: { fontSize: 12, lineHeight: 17 },
  confirmActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  deleteButton: { minHeight: 51, paddingHorizontal: 15, borderRadius: 16, backgroundColor: "#F08F8F", justifyContent: "center" },
  deleteButtonText: { color: "#3C1717", fontSize: 13, fontWeight: "800" },
  deleteLink: { minHeight: 49, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  deleteLinkText: { color: "#F08F8F", fontSize: 12, fontWeight: "800" },
});
