import { Priority, StudyKind, WeekDay } from "@/types/study";

export const weekDays: { key: WeekDay; label: string; short: string }[] = [
  { key: "seg", label: "Segunda", short: "S" },
  { key: "ter", label: "Terça", short: "T" },
  { key: "qua", label: "Quarta", short: "Q" },
  { key: "qui", label: "Quinta", short: "Q" },
  { key: "sex", label: "Sexta", short: "S" },
  { key: "sab", label: "Sábado", short: "S" },
  { key: "dom", label: "Domingo", short: "D" }
];

export const kindLabels: Record<StudyKind, string> = {
  curso: "Curso",
  faculdade: "Faculdade",
  pessoal: "Pessoal"
};

export const priorityLabels: Record<Priority, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta"
};

export const priorityTone: Record<Priority, string> = {
  baixa: "#7B8F3E",
  media: "#B28338",
  alta: "#D75D38"
};

export const trackAccents = ["#D75D38", "#7B8F3E", "#68486F", "#B28338", "#268985"];

export const themes = {
  light: {
    background: "#FFF8EA",
    surface: "#F7E9CC",
    elevated: "#FFFFFF",
    text: "#10151A",
    muted: "#6F675D",
    border: "#E2CFA9",
    primary: "#D75D38",
    secondary: "#7B8F3E",
    tertiary: "#68486F",
    success: "#268985",
    warning: "#B28338"
  },
  dark: {
    background: "#11161D",
    surface: "#1A222B",
    elevated: "#222B34",
    text: "#F2EAD7",
    muted: "#B8AE9C",
    border: "#3A4650",
    primary: "#F39B6D",
    secondary: "#9BD7C5",
    tertiary: "#CDA1D8",
    success: "#9BD7C5",
    warning: "#F0C36B"
  }
} as const;

export type ThemeColors = Record<keyof typeof themes.light, string>;
