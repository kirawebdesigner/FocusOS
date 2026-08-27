import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { startOfDay } from "@/lib/focus-utils";

export type Strictness = "Relaxed" | "Moderate" | "Strict" | "Hard";
export type ModeType = "study" | "build" | "deep-work" | "read" | "custom";

export type FocusMode = {
  id: string;
  name: string;
  type: ModeType;
  description: string;
  durationMinutes: number;
  blocked: string[];
  allowed: string[];
  strictness: Strictness;
  grayscale: boolean;
  dnd: boolean;
  accent: string;
};

export type FocusSession = {
  id: string;
  modeId: string;
  modeName: string;
  startedAt: number;
  durationSeconds: number;
  endedAt?: number;
  status: "active" | "completed" | "ended";
  blockedAttempts: number;
};

export type FocusSchedule = {
  id: string;
  modeId: string;
  days: string[];
  startTime: string;
  endTime: string;
  enabled: boolean;
};

type PersistedFocusState = {
  onboarded: boolean;
  selectedModeId: string;
  modes: FocusMode[];
  sessions: FocusSession[];
  schedules: FocusSchedule[];
};

type FocusContextValue = PersistedFocusState & {
  hydrated: boolean;
  activeMode?: FocusMode;
  completeOnboarding: (modeId: string) => void;
  startSession: (modeId: string, durationMinutes?: number) => void;
  endSession: (status?: "completed" | "ended") => void;
  addCustomMode: (mode: Omit<FocusMode, "id" | "type">) => void;
  toggleSchedule: (scheduleId: string) => void;
  addSchedule: (schedule: Omit<FocusSchedule, "id">) => void;
  deleteSchedule: (scheduleId: string) => void;
  clearLocalData: () => void;
  dailyFocusMinutes: number;
  weeklyMinutes: number[];
};

const STORAGE_KEY = "focus-os.local.v1";

const DEFAULT_MODES: FocusMode[] = [
  {
    id: "study",
    name: "Study",
    type: "study",
    description: "Research, revision, and schoolwork without the feed.",
    durationMinutes: 90,
    blocked: ["Instagram Reels", "YouTube Shorts", "Reddit", "Games"],
    allowed: ["Chrome", "Calculator", "Notes", "Drive"],
    strictness: "Moderate",
    grayscale: false,
    dnd: true,
    accent: "#8FE0B5",
  },
  {
    id: "build",
    name: "Build",
    type: "build",
    description: "Keep creation tools close. Put entertainment out of reach.",
    durationMinutes: 120,
    blocked: ["TikTok", "Instagram", "YouTube Shorts", "Games"],
    allowed: ["GitHub", "Figma", "Notion", "Chrome"],
    strictness: "Moderate",
    grayscale: false,
    dnd: true,
    accent: "#A7B7FF",
  },
  {
    id: "deep-work",
    name: "Deep Work",
    type: "deep-work",
    description: "A small whitelist for high-concentration work.",
    durationMinutes: 60,
    blocked: ["All unsupported targets"],
    allowed: ["Notes", "Notion", "Chrome", "Timer"],
    strictness: "Strict",
    grayscale: true,
    dnd: true,
    accent: "#D8B4FE",
  },
  {
    id: "read",
    name: "Read",
    type: "read",
    description: "Give one chapter your full attention.",
    durationMinutes: 45,
    blocked: ["Social feeds", "Short-form video", "Games"],
    allowed: ["Kindle", "Books", "Notes", "Ambient"],
    strictness: "Relaxed",
    grayscale: true,
    dnd: false,
    accent: "#F0C27B",
  },
  {
    id: "personal",
    name: "Personal",
    type: "custom",
    description: "A flexible space for your own rules.",
    durationMinutes: 30,
    blocked: ["Add a target"],
    allowed: ["Choose what stays available"],
    strictness: "Relaxed",
    grayscale: false,
    dnd: false,
    accent: "#9CC4C0",
  },
];

const DEFAULT_STATE: PersistedFocusState = {
  onboarded: false,
  selectedModeId: "study",
  modes: DEFAULT_MODES,
  sessions: [],
  schedules: [],
};

const FocusContext = createContext<FocusContextValue | null>(null);

export function FocusProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedFocusState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!stored) return;
        try {
          setState({ ...DEFAULT_STATE, ...JSON.parse(stored) });
        } catch {
          setState(DEFAULT_STATE);
        }
      })
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [hydrated, state]);

  const completeOnboarding = useCallback((modeId: string) => {
    setState((current) => ({ ...current, onboarded: true, selectedModeId: modeId }));
  }, []);

  const startSession = useCallback((modeId: string, durationMinutes?: number) => {
    setState((current) => {
      const mode = current.modes.find((item) => item.id === modeId) ?? current.modes[0];
      const duration = durationMinutes ?? mode.durationMinutes;
      const session: FocusSession = {
        id: `session-${Date.now()}`,
        modeId: mode.id,
        modeName: mode.name,
        startedAt: Date.now(),
        durationSeconds: duration * 60,
        status: "active",
        blockedAttempts: 0,
      };
      return { ...current, onboarded: true, selectedModeId: mode.id, sessions: [session, ...current.sessions] };
    });
  }, []);

  const endSession = useCallback((status: "completed" | "ended" = "completed") => {
    setState((current) => ({
      ...current,
      sessions: current.sessions.map((session, index) =>
        index === 0 && session.status === "active"
          ? { ...session, status, endedAt: Date.now() }
          : session,
      ),
    }));
  }, []);

  const addCustomMode = useCallback((mode: Omit<FocusMode, "id" | "type">) => {
    setState((current) => ({
      ...current,
      modes: [...current.modes, { ...mode, id: `custom-${Date.now()}`, type: "custom" }],
    }));
  }, []);

  const toggleSchedule = useCallback((scheduleId: string) => {
    setState((current) => ({
      ...current,
      schedules: current.schedules.map((schedule) =>
        schedule.id === scheduleId ? { ...schedule, enabled: !schedule.enabled } : schedule,
      ),
    }));
  }, []);

  const addSchedule = useCallback((schedule: Omit<FocusSchedule, "id">) => {
    setState((current) => ({
      ...current,
      schedules: [...current.schedules, { ...schedule, id: `schedule-${Date.now()}` }],
    }));
  }, []);

  const deleteSchedule = useCallback((scheduleId: string) => {
    setState((current) => ({
      ...current,
      schedules: current.schedules.filter((schedule) => schedule.id !== scheduleId),
    }));
  }, []);

  const clearLocalData = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  const activeSession = state.sessions.find((session) => session.status === "active");
  const activeMode = state.modes.find((mode) => mode.id === (activeSession?.modeId ?? state.selectedModeId));
  const dayStart = startOfDay(Date.now());
  const dailyFocusMinutes = Math.round(
    state.sessions
      .filter((session) => session.status === "completed" && (session.endedAt ?? 0) >= dayStart)
      .reduce((sum, session) => sum + session.durationSeconds / 60, 0),
  );
  const weeklyMinutes = useMemo(() => {
    const values = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      const start = date.getTime();
      const end = start + 24 * 60 * 60 * 1000;
      return Math.round(
        state.sessions
          .filter((session) => session.status === "completed" && (session.endedAt ?? 0) >= start && (session.endedAt ?? 0) < end)
          .reduce((sum, session) => sum + session.durationSeconds / 60, 0),
      );
    });
    return values;
  }, [state.sessions]);

  const value = useMemo<FocusContextValue>(
    () => ({
      ...state,
      hydrated,
      activeMode,
      completeOnboarding,
      startSession,
      endSession,
      addCustomMode,
      toggleSchedule,
      addSchedule,
      deleteSchedule,
      clearLocalData,
      dailyFocusMinutes,
      weeklyMinutes,
    }),
    [state, hydrated, activeMode, completeOnboarding, startSession, endSession, addCustomMode, toggleSchedule, addSchedule, deleteSchedule, clearLocalData, dailyFocusMinutes, weeklyMinutes],
  );

  return <FocusContext.Provider value={value}>{children}</FocusContext.Provider>;
}

export function useFocus() {
  const context = useContext(FocusContext);
  if (!context) throw new Error("useFocus must be used within FocusProvider");
  return context;
}
