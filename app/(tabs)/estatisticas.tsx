import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Header } from "@/components/Header";
import { ProgressBar } from "@/components/ProgressBar";
import { Screen } from "@/components/Screen";
import { priorityTone } from "@/constants/design";
import { useStudy } from "@/contexts/StudyContext";
import { Task } from "@/types/study";
import { addDays, todayKey, toDateKey } from "@/utils/date";

function lastDays(amount: number): string[] {
  const today = todayKey();
  return Array.from({ length: amount }, (_, index) => addDays(today, index - amount + 1));
}

const weekLabels = ["D", "S", "T", "Q", "Q", "S", "S"];

function monthKey(dateKey: string): string {
  return `${dateKey.slice(0, 7)}-01`;
}

function shiftMonth(dateKey: string, amount: number): string {
  const date = new Date(`${monthKey(dateKey)}T12:00:00`);
  date.setMonth(date.getMonth() + amount);
  return toDateKey(date);
}

function monthWeeks(dateKey: string): Array<Array<string | undefined>> {
  const firstDay = new Date(`${monthKey(dateKey)}T12:00:00`);
  const year = firstDay.getFullYear();
  const month = firstDay.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<string | undefined> = [];

  for (let emptyCell = 0; emptyCell < firstDay.getDay(); emptyCell += 1) {
    cells.push(undefined);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toDateKey(new Date(year, month, day, 12)));
  }

  while (cells.length % 7 !== 0) {
    cells.push(undefined);
  }

  return Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7));
}

function completionDateKey(task: Task): string | undefined {
  if (!task.completed || !task.completedAt) {
    return undefined;
  }

  const date = new Date(task.completedAt);

  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return toDateKey(date);
}

export default function StatsScreen() {
  const { state, colors, streak } = useStudy();
  const today = todayKey();
  const [visibleMonth, setVisibleMonth] = useState(monthKey(today));
  const [selectedDate, setSelectedDate] = useState(today);
  const days = lastDays(7);
  const totals = days.map((date) => ({
    date,
    minutes: state.sessions.filter((session) => session.date === date).reduce((sum, session) => sum + session.minutes, 0)
  }));
  const maxMinutes = Math.max(60, ...totals.map((item) => item.minutes));
  const weekMinutes = totals.reduce((sum, item) => sum + item.minutes, 0);
  const completedTasks = state.tasks.filter((task) => task.completed).length;
  const completedTasksByDate = useMemo(() => {
    const grouped = new Map<string, Task[]>();

    state.tasks.forEach((task) => {
      const date = completionDateKey(task);

      if (!date) {
        return;
      }

      grouped.set(date, [...(grouped.get(date) ?? []), task]);
    });

    return grouped;
  }, [state.tasks]);
  const selectedTasks = completedTasksByDate.get(selectedDate) ?? [];
  const weeks = useMemo(() => monthWeeks(visibleMonth), [visibleMonth]);
  const monthTitle = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(new Date(`${visibleMonth}T12:00:00`));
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
        <View className="mb-4 flex-row items-center justify-between gap-3">
          <Pressable accessibilityRole="button" accessibilityLabel="Mes anterior" onPress={() => setVisibleMonth((current) => shiftMonth(current, -1))} className="h-10 w-10 items-center justify-center rounded-md" style={{ backgroundColor: colors.surface }}>
            <Ionicons name="chevron-back" size={18} color={colors.text} />
          </Pressable>
          <Text className="min-w-0 flex-1 text-center text-lg font-black capitalize" style={{ color: colors.text }}>
            {monthTitle}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Proximo mes" onPress={() => setVisibleMonth((current) => shiftMonth(current, 1))} className="h-10 w-10 items-center justify-center rounded-md" style={{ backgroundColor: colors.surface }}>
            <Ionicons name="chevron-forward" size={18} color={colors.text} />
          </Pressable>
        </View>

        <View className="mb-2 flex-row">
          {weekLabels.map((label, index) => (
            <Text key={`${label}-${index}`} className="flex-1 text-center text-xs font-black uppercase" style={{ color: colors.muted }}>
              {label}
            </Text>
          ))}
        </View>

        <View className="gap-2">
          {weeks.map((week, weekIndex) => (
            <View key={weekIndex} className="flex-row gap-2">
              {week.map((date, dayIndex) => {
                const isToday = date === today;
                const isSelected = date === selectedDate;
                const taskCount = date ? completedTasksByDate.get(date)?.length ?? 0 : 0;
                const hasCompletedTasks = taskCount > 0;

                return (
                  <Pressable
                    key={date ?? `${weekIndex}-${dayIndex}`}
                    accessibilityRole="button"
                    accessibilityLabel={date ? `${date}: ${taskCount} tarefas concluidas` : "Dia fora do mes"}
                    disabled={!date}
                    onPress={() => date && setSelectedDate(date)}
                    className="h-11 flex-1 items-center justify-center rounded-md"
                    style={{
                      backgroundColor: isSelected ? colors.text : hasCompletedTasks ? colors.success : colors.surface,
                      borderColor: isToday ? colors.primary : isSelected ? colors.text : colors.border,
                      borderWidth: isToday || isSelected ? 2 : 1,
                      opacity: date ? 1 : 0
                    }}
                  >
                    <Text className="text-sm font-black" style={{ color: isSelected ? colors.background : hasCompletedTasks ? "#10151A" : colors.muted }}>
                      {date ? Number(date.slice(8)) : ""}
                    </Text>
                    {hasCompletedTasks ? <View className="mt-0.5 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: isSelected ? colors.primary : colors.text }} /> : null}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>

        <View className="mt-4 rounded-md p-3" style={{ backgroundColor: colors.surface }}>
          <Text className="text-sm font-black" style={{ color: colors.text }}>
            {selectedDate === today ? "Hoje" : new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long" }).format(new Date(`${selectedDate}T12:00:00`))}
          </Text>
          <Text className="mt-1 text-xs font-bold" style={{ color: colors.muted }}>
            {selectedTasks.length ? `${selectedTasks.length} tarefa(s) concluida(s)` : "Nenhuma tarefa concluida neste dia."}
          </Text>
          {selectedTasks.length ? (
            <View className="mt-3 gap-2">
              {selectedTasks.map((task) => (
                <View key={task.id} className="flex-row items-center gap-2 rounded-md px-3 py-2" style={{ backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
                  <View className="h-7 w-1.5 rounded-sm" style={{ backgroundColor: priorityTone[task.priority] }} />
                  <View className="min-w-0 flex-1">
                    <Text className="font-black" numberOfLines={1} style={{ color: colors.text }}>
                      {task.title}
                    </Text>
                    <Text className="text-xs font-bold" numberOfLines={1} style={{ color: colors.muted }}>
                      {task.description || "Sem descricao"}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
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
