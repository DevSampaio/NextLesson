import { Text, View } from "react-native";
import { Header } from "@/components/Header";
import { ProgressBar } from "@/components/ProgressBar";
import { Screen } from "@/components/Screen";
import { useStudy } from "@/contexts/StudyContext";
import { addDays, todayKey } from "@/utils/date";

function lastDays(amount: number): string[] {
  const today = todayKey();
  return Array.from({ length: amount }, (_, index) => addDays(today, index - amount + 1));
}

export default function StatsScreen() {
  const { state, colors, streak } = useStudy();
  const days = lastDays(7);
  const totals = days.map((date) => ({
    date,
    minutes: state.sessions.filter((session) => session.date === date).reduce((sum, session) => sum + session.minutes, 0)
  }));
  const maxMinutes = Math.max(60, ...totals.map((item) => item.minutes));
  const weekMinutes = totals.reduce((sum, item) => sum + item.minutes, 0);
  const completedTasks = state.tasks.filter((task) => task.completed).length;
  const sessionsByTrack = state.tracks
    .map((track) => ({
      track,
      minutes: state.sessions.filter((session) => session.trackId === track.id).reduce((sum, session) => sum + session.minutes, 0)
    }))
    .sort((a, b) => b.minutes - a.minutes);
  const topTrack = sessionsByTrack[0];

  return (
    <Screen>
      <Header title="Estatísticas" eyebrow="Ritmo real" />

      <View className="mb-5 flex-row flex-wrap gap-3">
        <View className="flex-1 rounded-md p-4" style={{ minWidth: 150, backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
          <Text className="text-xs font-black uppercase" style={{ color: colors.muted }}>
            Semana
          </Text>
          <Text className="mt-2 text-3xl font-black" style={{ color: colors.text }}>
            {Math.round(weekMinutes / 60)}h
          </Text>
          <Text className="mt-1 text-xs font-bold" style={{ color: colors.muted }}>
            {weekMinutes} min estudados
          </Text>
        </View>
        <View className="flex-1 rounded-md p-4" style={{ minWidth: 150, backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
          <Text className="text-xs font-black uppercase" style={{ color: colors.muted }}>
            Tarefas feitas
          </Text>
          <Text className="mt-2 text-3xl font-black" style={{ color: colors.text }}>
            {completedTasks}
          </Text>
          <Text className="mt-1 text-xs font-bold" style={{ color: colors.muted }}>
            Total do app
          </Text>
        </View>
      </View>

      <View className="mb-5 rounded-md p-4" style={{ backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
        <Text className="mb-4 text-lg font-black" style={{ color: colors.text }}>
          Horas nos últimos 7 dias
        </Text>
        <View className="h-44 flex-row items-end gap-2">
          {totals.map((item) => {
            const ratio = item.minutes / maxMinutes;
            const label = item.date.slice(8);
            return (
              <View key={item.date} className="flex-1 items-center gap-2">
                <View className="w-full justify-end rounded-sm" style={{ height: 120, backgroundColor: colors.surface }}>
                  <View className="w-full rounded-sm" style={{ height: Math.max(6, ratio * 120), backgroundColor: item.minutes >= state.config.minimumGoalMinutes ? colors.secondary : colors.primary }} />
                </View>
                <Text className="text-xs font-black" style={{ color: colors.muted }}>
                  {label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <View className="mb-5 rounded-md p-4" style={{ backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
        <Text className="mb-3 text-lg font-black" style={{ color: colors.text }}>
          Matéria mais estudada
        </Text>
        {topTrack && topTrack.minutes > 0 ? (
          <>
            <View className="mb-3 flex-row items-center gap-3">
              <View className="h-10 w-3 rounded-sm" style={{ backgroundColor: topTrack.track.accent }} />
              <View className="min-w-0 flex-1">
                <Text className="text-xl font-black" style={{ color: colors.text }}>
                  {topTrack.track.name}
                </Text>
                <Text className="text-sm font-bold" style={{ color: colors.muted }}>
                  {topTrack.minutes} minutos registrados
                </Text>
              </View>
            </View>
            <ProgressBar value={topTrack.track.progress / 100} label="Progresso declarado" accent={topTrack.track.accent} />
          </>
        ) : (
          <Text className="text-sm font-bold" style={{ color: colors.muted }}>
            Registre um estudo em algum marcador para descobrir o foco da semana.
          </Text>
        )}
      </View>

      <View className="rounded-md p-4" style={{ backgroundColor: colors.text }}>
        <Text className="mb-3 text-lg font-black" style={{ color: colors.background }}>
          Conquistas
        </Text>
        <View className="gap-3">
          {[7, 30, 100].map((goal) => {
            const unlocked = streak.best >= goal;
            return (
              <View key={goal} className="rounded-md p-3" style={{ backgroundColor: unlocked ? colors.primary : colors.surface }}>
                <Text className="font-black" style={{ color: unlocked ? "#10151A" : colors.text }}>
                  {goal} dias de ofensiva
                </Text>
                <Text className="mt-1 text-xs font-bold" style={{ color: unlocked ? "#10151A" : colors.muted }}>
                  {unlocked ? "Desbloqueada" : `Faltam ${Math.max(0, goal - streak.best)} dias para liberar`}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}
