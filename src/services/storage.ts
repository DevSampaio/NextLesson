import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState } from "@/types/study";
import { todayKey } from "@/utils/date";

const STORAGE_KEY = "rotina-estudos:v1";

const now = new Date().toISOString();
const today = todayKey();

export const initialState: AppState = {
  tasks: [
    {
      id: "task-1",
      title: "Revisar estruturas de dados",
      description: "Fechar exercícios de listas e árvores.",
      kind: "faculdade",
      subject: "Algoritmos",
      priority: "alta",
      dueDate: today,
      completed: false,
      createdAt: now
    },
    {
      id: "task-2",
      title: "Assistir aula do curso de mobile",
      description: "Continuar o módulo de navegação.",
      kind: "curso",
      trackId: "track-1",
      priority: "media",
      dueDate: today,
      completed: false,
      createdAt: now
    }
  ],
  tracks: [
    {
      id: "track-1",
      name: "Curso React Native",
      kind: "curso",
      whereStopped: "Módulo 3, aula 5 - Navegação por abas",
      progress: 42,
      weekDays: ["ter", "qui", "sex"],
      accent: "#D75D38"
    },
    {
      id: "track-2",
      name: "Algoritmos",
      kind: "faculdade",
      whereStopped: "Árvores binárias: exercícios 4 a 7",
      progress: 58,
      weekDays: ["seg", "qua"],
      accent: "#7B8F3E"
    }
  ],
  sessions: [],
  config: {
    minimumGoalMinutes: 60,
    bestStreak: 0,
    streakFreezeAvailable: 1,
    theme: "sistema",
    onboarded: true
  }
};

export async function loadState(): Promise<AppState> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return initialState;
  }

  try {
    return { ...initialState, ...JSON.parse(raw) } as AppState;
  } catch {
    return initialState;
  }
}

export async function saveState(state: AppState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
