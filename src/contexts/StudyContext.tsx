import { PropsWithChildren, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import { AppConfig, AppState, StudySession, StudyTrack, Task, ThemePreference } from "@/types/study";
import { ThemeColors, themes } from "@/constants/design";
import { createInitialState, defaultConfig, initialState, loadState, saveState } from "@/services/storage";
import { todayKey } from "@/utils/date";
import { calculateStreak } from "@/utils/streak";

type TaskDraft = Omit<Task, "id" | "createdAt" | "completed" | "completedAt"> & {
  completed?: boolean;
};

type TrackDraft = Omit<StudyTrack, "id">;

type StudyContextValue = {
  state: AppState;
  hydrated: boolean;
  colorMode: "light" | "dark";
  colors: ThemeColors;
  streak: ReturnType<typeof calculateStreak>;
  todayGoalRatio: number;
  todaySessions: StudySession[];
  addTask: (draft: TaskDraft) => void;
  updateTask: (task: Task) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  addTrack: (draft: TrackDraft) => void;
  updateTrack: (track: StudyTrack) => void;
  deleteTrack: (trackId: string) => void;
  addStudyMinutes: (minutes: number, trackId?: string, note?: string) => void;
  updateStudySession: (session: StudySession) => void;
  deleteStudySession: (sessionId: string) => void;
  updateStreakCorrection: (days: number, minutes: number) => void;
  updateConfig: (patch: Partial<AppConfig>) => void;
  resetPreferences: () => void;
  resetAllData: () => void;
  setTheme: (theme: ThemePreference) => void;
};

const StudyContext = createContext<StudyContextValue | undefined>(undefined);

function id(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function withCompletionDate(task: Task, previousTask?: Task): Task {
  if (!task.completed) {
    return { ...task, completedAt: undefined };
  }

  return {
    ...task,
    completedAt: task.completedAt ?? previousTask?.completedAt ?? new Date().toISOString()
  };
}

export function StudyProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [state, setState] = useState<AppState>(initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;

    loadState()
      .then((stored) => {
        if (mounted) {
          setState(stored);
          setHydrated(true);
        }
      })
      .catch(() => setHydrated(true));

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated) {
      void saveState(state);
    }
  }, [hydrated, state]);

  const colorMode: "light" | "dark" = state.config.theme === "sistema" ? (systemScheme === "dark" ? "dark" : "light") : state.config.theme === "escuro" ? "dark" : "light";
  const colors = themes[colorMode];
  const streak = useMemo(() => calculateStreak(state.sessions, state.config), [state.config, state.sessions]);
  const todaySessions = useMemo(() => state.sessions.filter((session) => session.date === todayKey()), [state.sessions]);
  const todayGoalRatio = Math.min(1, streak.todayMinutes / state.config.minimumGoalMinutes);

  const commit = useCallback((updater: (current: AppState) => AppState) => {
    setState((current) => {
      const next = updater(current);
      const nextStreak = calculateStreak(next.sessions, next.config);
      return {
        ...next,
        config: {
          ...next.config,
          bestStreak: nextStreak.best
        }
      };
    });
  }, []);

  const addTask = useCallback(
    (draft: TaskDraft) => {
      commit((current) => ({
        ...current,
        tasks: [
          withCompletionDate({
            ...draft,
            id: id("task"),
            completed: draft.completed ?? false,
            createdAt: new Date().toISOString()
          }),
          ...current.tasks
        ]
      }));
    },
    [commit]
  );

  const updateTask = useCallback(
    (task: Task) => {
      commit((current) => ({
        ...current,
        tasks: current.tasks.map((item) => (item.id === task.id ? withCompletionDate(task, item) : item))
      }));
    },
    [commit]
  );

  const toggleTask = useCallback(
    (taskId: string) => {
      commit((current) => ({
        ...current,
        tasks: current.tasks.map((task) => {
          if (task.id !== taskId) {
            return task;
          }

          const completed = !task.completed;
          return {
            ...task,
            completed,
            completedAt: completed ? new Date().toISOString() : undefined
          };
        })
      }));
    },
    [commit]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      commit((current) => ({
        ...current,
        tasks: current.tasks.filter((task) => task.id !== taskId)
      }));
    },
    [commit]
  );

  const addTrack = useCallback(
    (draft: TrackDraft) => {
      commit((current) => ({
        ...current,
        tracks: [{ ...draft, id: id("track") }, ...current.tracks]
      }));
    },
    [commit]
  );

  const updateTrack = useCallback(
    (track: StudyTrack) => {
      commit((current) => ({
        ...current,
        tracks: current.tracks.map((item) => (item.id === track.id ? track : item))
      }));
    },
    [commit]
  );

  const deleteTrack = useCallback(
    (trackId: string) => {
      commit((current) => ({
        ...current,
        tracks: current.tracks.filter((track) => track.id !== trackId),
        tasks: current.tasks.map((task) => (task.trackId === trackId ? { ...task, trackId: undefined } : task)),
        sessions: current.sessions.map((session) => (session.trackId === trackId ? { ...session, trackId: undefined } : session))
      }));
    },
    [commit]
  );

  const addStudyMinutes = useCallback(
    (minutes: number, trackId?: string, note?: string) => {
      const track = state.tracks.find((item) => item.id === trackId);
      commit((current) => ({
        ...current,
        sessions: [
          {
            id: id("session"),
            date: todayKey(),
            kind: track?.kind ?? "pessoal",
            trackId,
            minutes,
            note,
            createdAt: new Date().toISOString()
          },
          ...current.sessions
        ]
      }));
    },
    [commit, state.tracks]
  );

  const updateStudySession = useCallback(
    (session: StudySession) => {
      commit((current) => ({
        ...current,
        sessions: current.sessions.map((item) => (item.id === session.id ? session : item))
      }));
    },
    [commit]
  );

  const deleteStudySession = useCallback(
    (sessionId: string) => {
      commit((current) => ({
        ...current,
        sessions: current.sessions.filter((session) => session.id !== sessionId)
      }));
    },
    [commit]
  );

  const updateStreakCorrection = useCallback(
    (days: number, minutes: number) => {
      commit((current) => ({
        ...current,
        config: {
          ...current.config,
          manualCurrentStreak: Math.max(0, Math.floor(days)),
          manualTodayMinutes: Math.max(0, Math.floor(minutes))
        }
      }));
    },
    [commit]
  );

  const updateConfig = useCallback(
    (patch: Partial<AppConfig>) => {
      commit((current) => ({
        ...current,
        config: {
          ...current.config,
          ...patch
        }
      }));
    },
    [commit]
  );

  const resetPreferences = useCallback(() => {
    commit((current) => ({
      ...current,
      config: {
        ...defaultConfig,
        bestStreak: current.config.bestStreak,
        manualCurrentStreak: current.config.manualCurrentStreak,
        manualTodayMinutes: current.config.manualTodayMinutes
      }
    }));
  }, [commit]);

  const resetAllData = useCallback(() => {
    setState(createInitialState());
  }, []);

  const setTheme = useCallback(
    (theme: ThemePreference) => {
      updateConfig({ theme });
    },
    [updateConfig]
  );

  const value = useMemo(
    () => ({
      state,
      hydrated,
      colorMode,
      colors,
      streak,
      todayGoalRatio,
      todaySessions,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      addTrack,
      updateTrack,
      deleteTrack,
      addStudyMinutes,
      updateStudySession,
      deleteStudySession,
      updateStreakCorrection,
      updateConfig,
      resetPreferences,
      resetAllData,
      setTheme
    }),
    [
      addStudyMinutes,
      addTask,
      addTrack,
      colorMode,
      colors,
      deleteTask,
      deleteTrack,
      deleteStudySession,
      hydrated,
      resetAllData,
      resetPreferences,
      setTheme,
      state,
      streak,
      todayGoalRatio,
      todaySessions,
      toggleTask,
      updateConfig,
      updateStreakCorrection,
      updateStudySession,
      updateTask,
      updateTrack
    ]
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy(): StudyContextValue {
  const context = useContext(StudyContext);

  if (!context) {
    throw new Error("useStudy must be used inside StudyProvider");
  }

  return context;
}
