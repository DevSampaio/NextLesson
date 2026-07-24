import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppConfig, AppState, Task } from "@/types/study";
import { todayKey } from "@/utils/date";

const STORAGE_KEY = "rotina-estudos:v1";

export const defaultConfig: AppConfig = {
  minimumGoalMinutes: 60,
  bestStreak: 0,
  streakFreezeAvailable: 1,
  theme: "sistema",
  onboarded: true
};

export function createInitialState(): AppState {
  const now = new Date().toISOString();
  const today = todayKey();

  return {
    tasks: [
      {
        id: "task-1",
        title: "Revisar estruturas de dados",
        description: "Fechar exercicios de listas e arvores.",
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
        description: "Continuar o modulo de navegacao.",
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
        whereStopped: "Modulo 3, aula 5 - Navegacao por abas",
        progress: 42,
        weekDays: ["ter", "qui", "sex"],
        accent: "#D75D38"
      },
      {
        id: "track-2",
        name: "Algoritmos",
        kind: "faculdade",
        whereStopped: "Arvores binarias: exercicios 4 a 7",
        progress: 58,
        weekDays: ["seg", "qua"],
        accent: "#7B8F3E"
      }
    ],
    sessions: [],
    config: { ...defaultConfig }
  };
}

export const initialState: AppState = createInitialState();

function normalizeTask(task: Task, migratedAt: string): Task {
  return {
    ...task,
    completedAt: task.completed ? task.completedAt || migratedAt : undefined
  };
}

export async function loadState(): Promise<AppState> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return initialState;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const migratedAt = new Date().toISOString();
    const tasks = (parsed.tasks ?? initialState.tasks).map((task) => normalizeTask(task, migratedAt));

    return {
      ...initialState,
      ...parsed,
      tasks,
      config: {
        ...defaultConfig,
        ...parsed.config
      }
    };
  } catch {
    return initialState;
  }
}

export async function saveState(state: AppState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
