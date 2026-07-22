import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useStudy } from "@/contexts/StudyContext";

const icons = {
  index: "flame-outline",
  tarefas: "checkbox-outline",
  cursos: "bookmark-outline",
  agenda: "calendar-outline",
  estatisticas: "stats-chart-outline",
  configuracoes: "settings-outline"
} as const;

export default function TabsLayout() {
  const { colors } = useStudy();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 10);

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.elevated,
          borderTopColor: colors.border,
          height: 60 + bottomInset,
          paddingBottom: bottomInset,
          paddingTop: 8
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "800"
        },
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name as keyof typeof icons]} size={size} color={color} />
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Hoje" }} />
      <Tabs.Screen name="tarefas" options={{ title: "Tarefas" }} />
      <Tabs.Screen name="cursos" options={{ title: "Marcadores" }} />
      <Tabs.Screen name="agenda" options={{ title: "Agenda" }} />
      <Tabs.Screen name="estatisticas" options={{ title: "Stats" }} />
      <Tabs.Screen name="configuracoes" options={{ title: "Ajustes" }} />
    </Tabs>
  );
}
