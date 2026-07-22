export type StudyKind = "curso" | "faculdade" | "pessoal";

export type Priority = "baixa" | "media" | "alta";

export type ThemePreference = "claro" | "escuro" | "sistema";

export type WeekDay = "seg" | "ter" | "qua" | "qui" | "sex" | "sab" | "dom";

export type Task = {
  id: string;
  title: string;
  description: string;
  kind: StudyKind;
  subject?: string;
  trackId?: string;
  priority: Priority;
  dueDate?: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
};

export type StudyTrack = {
  id: string;
  name: string;
  kind: Exclude<StudyKind, "pessoal">;
  whereStopped: string;
  progress: number;
  weekDays: WeekDay[];
  accent: string;
};

export type StudySession = {
  id: string;
  date: string;
  kind: StudyKind;
  trackId?: string;
  minutes: number;
  note?: string;
  createdAt: string;
};

export type AppConfig = {
  minimumGoalMinutes: number;
  bestStreak: number;
  streakFreezeAvailable: number;
  theme: ThemePreference;
  onboarded: boolean;
  manualCurrentStreak?: number;
  manualTodayMinutes?: number;
};

export type AppState = {
  tasks: Task[];
  tracks: StudyTrack[];
  sessions: StudySession[];
  config: AppConfig;
};

export type StreakStats = {
  current: number;
  best: number;
  studiedToday: boolean;
  todayMinutes: number;
};
