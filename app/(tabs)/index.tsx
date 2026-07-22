import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { EmptyState } from "@/components/EmptyState";
import { Header } from "@/components/Header";
import { ProgressBar } from "@/components/ProgressBar";
import { Screen } from "@/components/Screen";
import { TaskItem } from "@/components/TaskItem";
import { kindLabels, weekDays } from "@/constants/design";
import { useStudy } from "@/contexts/StudyContext";
import { StudyTrack } from "@/types/study";
import { getWeekDay, todayKey } from "@/utils/date";

export default function HomeScreen() {
  const { state, colors, streak, todayGoalRatio, addStudyMinutes, toggleTask, updateTask, deleteTask } = useStudy();
  const today = todayKey();
  const day = getWeekDay(today);
  const [selectedTrack, setSelectedTrack] = useState<StudyTrack | undefined>(state.tracks.find((track) => track.weekDays.includes(day)) ?? state.tracks[0]);
  const [manualMinutes, setManualMinutes] = useState("15");

  const dayLabel = weekDays.find((item) => item.key === day)?.label ?? "Hoje";
  const todayTasks = useMemo(() => state.tasks.filter((task) => !task.completed && task.dueDate === today).slice(0, 3), [state.tasks, today]);
  const todayTracks = useMemo(() => state.tracks.filter((track) => track.weekDays.includes(day)), [day, state.tracks]);

  const registerMinutes = (minutes: number): void => {
    addStudyMinutes(minutes, selectedTrack?.id, selectedTrack ? `Estudo rápido: ${selectedTrack.name}` : "Estudo livre");
  };

  return (
    <Screen>
      <Header eyebrow={dayLabel} title="Sua chama de estudo" />

      <View className="mb-5 rounded-md p-5" style={{ backgroundColor: colors.text }}>
        <View className="flex-row flex-wrap items-center justify-between gap-4">
          <View className="min-w-0 flex-1">
            <Text className="text-sm font-black uppercase" style={{ color: colors.primary }}>
              Ofensiva atual
            </Text>
            <Text className="mt-1 text-6xl font-black" style={{ color: colors.background }}>
              {streak.current}
            </Text>
          </View>
          <View className="h-24 w-24 flex-shrink-0 items-center justify-center rounded-md" style={{ backgroundColor: colors.primary, transform: [{ rotate: "5deg" }] }}>
            <Ionicons name={streak.studiedToday ? "flame" : "flame-outline"} size={52} color="#10151A" />
          </View>
        </View>
        <Text className="mt-3 text-base font-bold leading-6" style={{ color: colors.background }}>
          {streak.studiedToday ? "Meta batida hoje. A ofensiva segue viva." : "Registre pelo menos a meta do dia para manter a ofensiva."}
        </Text>
        <View className="mt-5">
          <ProgressBar value={todayGoalRatio} label={`${streak.todayMinutes}/${state.config.minimumGoalMinutes} minutos hoje`} accent={colors.primary} />
        </View>
        <Text className="mt-3 text-xs font-black uppercase" style={{ color: colors.secondary }}>
          Recorde: {streak.best} dias
        </Text>
      </View>

      <View className="mb-5 rounded-md p-4" style={{ backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
        <Text className="mb-3 text-lg font-black" style={{ color: colors.text }}>
          Registro rápido
        </Text>
        <View className="mb-3 flex-row flex-wrap gap-2">
          {state.tracks.map((track) => {
            const selected = selectedTrack?.id === track.id;
            return (
              <Pressable
                key={track.id}
                accessibilityRole="button"
                onPress={() => setSelectedTrack(track)}
                className="rounded-md px-3 py-2"
                style={{ backgroundColor: selected ? track.accent : colors.surface, borderColor: colors.border, borderWidth: 1 }}
              >
                <Text className="text-xs font-black" style={{ color: selected ? "#10151A" : colors.text }}>
                  {track.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View className="flex-row flex-wrap gap-2">
          {[15, 25, 60].map((minutes) => (
            <ActionButton key={minutes} label={`+${minutes}m`} icon="timer-outline" onPress={() => registerMinutes(minutes)} tone={minutes === 60 ? "secondary" : "ghost"} style={{ flexGrow: 1, flexBasis: "30%" }} />
          ))}
        </View>
        <View className="mt-3 flex-row flex-wrap gap-2">
          <TextInput
            keyboardType="number-pad"
            value={manualMinutes}
            onChangeText={setManualMinutes}
            placeholder="Minutos"
            placeholderTextColor={colors.muted}
            className="h-12 flex-grow rounded-md px-3 text-base font-bold"
            style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
          />
          <ActionButton label="Registrar" icon="add" onPress={() => registerMinutes(Math.max(1, Number(manualMinutes) || 1))} style={{ flexGrow: 1 }} />
        </View>
      </View>

      <View className="mb-5">
        <Text className="mb-3 text-xl font-black" style={{ color: colors.text }}>
          Plano de hoje
        </Text>
        {todayTracks.length ? (
          <View className="gap-2">
            {todayTracks.map((track) => (
              <View key={track.id} className="flex-row items-center gap-3 rounded-md p-3" style={{ backgroundColor: colors.surface }}>
                <View className="h-9 w-3 rounded-sm" style={{ backgroundColor: track.accent }} />
                <View className="min-w-0 flex-1">
                  <Text className="font-black" style={{ color: colors.text }}>
                    {track.name}
                  </Text>
                  <Text className="text-xs font-bold" style={{ color: colors.muted }}>
                    {kindLabels[track.kind]} · {track.whereStopped}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <EmptyState title="Dia livre no calendário" message="Use a aba Agenda para escolher o que estudar neste dia." icon="calendar-outline" />
        )}
      </View>

      <View>
        <Text className="mb-3 text-xl font-black" style={{ color: colors.text }}>
          Tarefas para hoje
        </Text>
        {todayTasks.length ? (
          todayTasks.map((task) => (
            <TaskItem key={task.id} task={task} onToggle={() => toggleTask(task.id)} onEdit={() => updateTask({ ...task, completed: task.completed })} onDelete={() => deleteTask(task.id)} />
          ))
        ) : (
          <EmptyState title="Nada vencendo hoje" message="Respira. Quando pintar algo urgente, ele aparece aqui." icon="checkmark-done-outline" />
        )}
      </View>
    </Screen>
  );
}
