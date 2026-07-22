import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { EmptyState } from "@/components/EmptyState";
import { Header } from "@/components/Header";
import { ProgressBar } from "@/components/ProgressBar";
import { Screen } from "@/components/Screen";
import { TaskItem } from "@/components/TaskItem";
import { kindLabels, weekDays } from "@/constants/design";
import { useStudy } from "@/contexts/StudyContext";
import { StudySession, StudyTrack } from "@/types/study";
import { getWeekDay, todayKey } from "@/utils/date";

const FREE_STUDY_ID = "free";

function isWholeNumber(value: string): boolean {
  return /^\d+$/.test(value.trim());
}

function formatSessionTime(createdAt: string): string {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return "00:00";
  }

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function timeIsValid(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value.trim());
}

function withSessionTime(session: StudySession, time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const nextDate = new Date(session.createdAt);

  if (Number.isNaN(nextDate.getTime())) {
    const [year, month, day] = session.date.split("-").map(Number);
    nextDate.setFullYear(year, month - 1, day);
  }

  nextDate.setHours(hours, minutes, 0, 0);
  return nextDate.toISOString();
}

export default function HomeScreen() {
  const {
    state,
    colors,
    streak,
    todayGoalRatio,
    todaySessions,
    addStudyMinutes,
    updateStudySession,
    deleteStudySession,
    updateStreakCorrection,
    toggleTask,
    updateTask,
    deleteTask
  } = useStudy();
  const insets = useSafeAreaInsets();
  const today = todayKey();
  const day = getWeekDay(today);
  const [selectedTrack, setSelectedTrack] = useState<StudyTrack | undefined>(state.tracks.find((track) => track.weekDays.includes(day)) ?? state.tracks[0]);
  const [manualMinutes, setManualMinutes] = useState("15");
  const [streakModalOpen, setStreakModalOpen] = useState(false);
  const [streakDaysInput, setStreakDaysInput] = useState("");
  const [streakMinutesInput, setStreakMinutesInput] = useState("");
  const [editingSession, setEditingSession] = useState<StudySession | undefined>();
  const [sessionMinutesInput, setSessionMinutesInput] = useState("");
  const [sessionTimeInput, setSessionTimeInput] = useState("");
  const [sessionTrackId, setSessionTrackId] = useState(FREE_STUDY_ID);

  const dayLabel = weekDays.find((item) => item.key === day)?.label ?? "Hoje";
  const todayTasks = useMemo(() => state.tasks.filter((task) => !task.completed && task.dueDate === today).slice(0, 3), [state.tasks, today]);
  const todayTracks = useMemo(() => state.tracks.filter((track) => track.weekDays.includes(day)), [day, state.tracks]);
  const orderedTodaySessions = useMemo(() => [...todaySessions].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [todaySessions]);

  const registerMinutes = (minutes: number): void => {
    const track = state.tracks.find((item) => item.id === selectedTrack?.id);
    addStudyMinutes(minutes, track?.id, track ? `Estudo rapido: ${track.name}` : "Estudo livre");
  };

  const openStreakEditor = (): void => {
    setStreakDaysInput(String(streak.current));
    setStreakMinutesInput(String(streak.todayMinutes));
    setStreakModalOpen(true);
  };

  const saveStreakCorrection = (): void => {
    if (!isWholeNumber(streakDaysInput) || !isWholeNumber(streakMinutesInput)) {
      Alert.alert("Valores invalidos", "Informe dias e minutos usando numeros inteiros positivos ou zero.");
      return;
    }

    updateStreakCorrection(Number(streakDaysInput), Number(streakMinutesInput));
    setStreakModalOpen(false);
  };

  const openSessionEditor = (session: StudySession): void => {
    setEditingSession(session);
    setSessionMinutesInput(String(session.minutes));
    setSessionTimeInput(formatSessionTime(session.createdAt));
    setSessionTrackId(session.trackId ?? FREE_STUDY_ID);
  };

  const closeSessionEditor = (): void => {
    setEditingSession(undefined);
    setSessionMinutesInput("");
    setSessionTimeInput("");
    setSessionTrackId(FREE_STUDY_ID);
  };

  const saveSession = (): void => {
    if (!editingSession) {
      return;
    }

    if (!isWholeNumber(sessionMinutesInput) || Number(sessionMinutesInput) < 1) {
      Alert.alert("Minutos invalidos", "Informe um valor inteiro maior que zero.");
      return;
    }

    if (!timeIsValid(sessionTimeInput)) {
      Alert.alert("Horario invalido", "Use o formato HH:mm, por exemplo 09:30.");
      return;
    }

    const track = state.tracks.find((item) => item.id === sessionTrackId);
    updateStudySession({
      ...editingSession,
      minutes: Number(sessionMinutesInput),
      kind: track?.kind ?? "pessoal",
      trackId: track?.id,
      note: track ? `Estudo rapido: ${track.name}` : "Estudo livre",
      createdAt: withSessionTime(editingSession, sessionTimeInput)
    });
    closeSessionEditor();
  };

  const confirmDeleteSession = (): void => {
    if (!editingSession) {
      return;
    }

    Alert.alert("Excluir registro?", "O registro rapido sera removido e as estatisticas serao recalculadas.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => {
          deleteStudySession(editingSession.id);
          closeSessionEditor();
        }
      }
    ]);
  };

  return (
    <Screen>
      <Header eyebrow={dayLabel} title="Sua chama de estudo" />

      <View className="mb-5 rounded-md p-5" style={{ backgroundColor: colors.text }}>
        <View className="flex-row flex-wrap items-start justify-between gap-4">
          <View className="min-w-0 flex-1">
            <Text className="text-sm font-black uppercase" style={{ color: colors.primary }}>
              Ofensiva atual
            </Text>
            <Text className="mt-1 text-6xl font-black" style={{ color: colors.background }}>
              {streak.current}
            </Text>
          </View>
          <View className="flex-shrink-0 items-end gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Editar ofensiva"
              onPress={openStreakEditor}
              className="h-10 w-10 items-center justify-center rounded-md"
              style={{ backgroundColor: colors.background }}
            >
              <Ionicons name="create-outline" size={20} color={colors.text} />
            </Pressable>
            <View className="h-24 w-24 items-center justify-center rounded-md" style={{ backgroundColor: colors.primary, transform: [{ rotate: "5deg" }] }}>
              <Ionicons name={streak.studiedToday ? "flame" : "flame-outline"} size={52} color="#10151A" />
            </View>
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
          Registro rapido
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

        <View className="mt-5">
          <Text className="mb-2 text-sm font-black uppercase" style={{ color: colors.muted }}>
            Registros de hoje
          </Text>
          {orderedTodaySessions.length ? (
            <View className="gap-2">
              {orderedTodaySessions.map((session) => {
                const track = state.tracks.find((item) => item.id === session.trackId);
                return (
                  <View key={session.id} className="flex-row items-center gap-3 rounded-md p-3" style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }}>
                    <View className="h-9 w-2 rounded-sm" style={{ backgroundColor: track?.accent ?? colors.secondary }} />
                    <View className="min-w-0 flex-1">
                      <Text className="font-black" style={{ color: colors.text }}>
                        {session.minutes} min - {track?.name ?? kindLabels[session.kind]}
                      </Text>
                      <Text className="text-xs font-bold" style={{ color: colors.muted }}>
                        {formatSessionTime(session.createdAt)}
                      </Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Editar registro rapido"
                      onPress={() => openSessionEditor(session)}
                      className="h-10 w-10 items-center justify-center rounded-md"
                      style={{ backgroundColor: colors.elevated }}
                    >
                      <Ionicons name="create-outline" size={18} color={colors.text} />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ) : (
            <Text className="text-sm font-bold" style={{ color: colors.muted }}>
              Nenhum registro feito hoje.
            </Text>
          )}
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
                    {kindLabels[track.kind]} - {track.whereStopped}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <EmptyState title="Dia livre no calendario" message="Use a aba Agenda para escolher o que estudar neste dia." icon="calendar-outline" />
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

      <Modal animationType="slide" transparent visible={streakModalOpen} onRequestClose={() => setStreakModalOpen(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.45)" }}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "flex-end", paddingTop: insets.top + 24 }} keyboardShouldPersistTaps="handled">
            <View className="rounded-t-md p-5" style={{ backgroundColor: colors.background, paddingBottom: insets.bottom + 20 }}>
              <Text className="text-xl font-black" style={{ color: colors.text }}>
                Editar ofensiva
              </Text>
              <Text className="mt-2 text-sm font-bold leading-5" style={{ color: colors.muted }}>
                Corrija manualmente os dias e minutos de hoje. Use zero quando quiser limpar a correcao visual.
              </Text>
              <View className="mt-4 gap-3">
                <View>
                  <Text className="mb-2 text-xs font-black uppercase" style={{ color: colors.muted }}>
                    Dias atuais
                  </Text>
                  <TextInput
                    keyboardType="number-pad"
                    value={streakDaysInput}
                    onChangeText={setStreakDaysInput}
                    placeholder="0"
                    placeholderTextColor={colors.muted}
                    className="h-12 rounded-md px-3 text-base font-black"
                    style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
                  />
                </View>
                <View>
                  <Text className="mb-2 text-xs font-black uppercase" style={{ color: colors.muted }}>
                    Minutos hoje
                  </Text>
                  <TextInput
                    keyboardType="number-pad"
                    value={streakMinutesInput}
                    onChangeText={setStreakMinutesInput}
                    placeholder="0"
                    placeholderTextColor={colors.muted}
                    className="h-12 rounded-md px-3 text-base font-black"
                    style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
                  />
                </View>
              </View>
              <View className="mt-4 flex-row flex-wrap gap-2">
                <ActionButton label="Cancelar" icon="close-outline" onPress={() => setStreakModalOpen(false)} tone="ghost" style={{ flexGrow: 1 }} />
                <ActionButton label="Salvar" icon="checkmark-outline" onPress={saveStreakCorrection} style={{ flexGrow: 1 }} />
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      <Modal animationType="slide" transparent visible={Boolean(editingSession)} onRequestClose={closeSessionEditor}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.45)" }}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "flex-end", paddingTop: insets.top + 24 }} keyboardShouldPersistTaps="handled">
            <View className="rounded-t-md p-5" style={{ backgroundColor: colors.background, paddingBottom: insets.bottom + 20 }}>
              <Text className="text-xl font-black" style={{ color: colors.text }}>
                Editar registro
              </Text>
              <View className="mt-4 gap-3">
                <View>
                  <Text className="mb-2 text-xs font-black uppercase" style={{ color: colors.muted }}>
                    Minutos
                  </Text>
                  <TextInput
                    keyboardType="number-pad"
                    value={sessionMinutesInput}
                    onChangeText={setSessionMinutesInput}
                    placeholder="25"
                    placeholderTextColor={colors.muted}
                    className="h-12 rounded-md px-3 text-base font-black"
                    style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
                  />
                </View>
                <View>
                  <Text className="mb-2 text-xs font-black uppercase" style={{ color: colors.muted }}>
                    Horario
                  </Text>
                  <TextInput
                    keyboardType="numbers-and-punctuation"
                    value={sessionTimeInput}
                    onChangeText={setSessionTimeInput}
                    placeholder="09:30"
                    placeholderTextColor={colors.muted}
                    className="h-12 rounded-md px-3 text-base font-black"
                    style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
                  />
                </View>
                <View>
                  <Text className="mb-2 text-xs font-black uppercase" style={{ color: colors.muted }}>
                    Tipo
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setSessionTrackId(FREE_STUDY_ID)}
                      className="rounded-md px-3 py-2"
                      style={{ backgroundColor: sessionTrackId === FREE_STUDY_ID ? colors.secondary : colors.surface, borderColor: colors.border, borderWidth: 1 }}
                    >
                      <Text className="text-xs font-black" style={{ color: sessionTrackId === FREE_STUDY_ID ? "#10151A" : colors.text }}>
                        Pessoal
                      </Text>
                    </Pressable>
                    {state.tracks.map((track) => {
                      const selected = sessionTrackId === track.id;
                      return (
                        <Pressable
                          key={track.id}
                          accessibilityRole="button"
                          onPress={() => setSessionTrackId(track.id)}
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
                </View>
              </View>
              <View className="mt-4 flex-row flex-wrap gap-2">
                <ActionButton label="Excluir" icon="trash-outline" onPress={confirmDeleteSession} tone="danger" style={{ flexGrow: 1 }} />
                <ActionButton label="Cancelar" icon="close-outline" onPress={closeSessionEditor} tone="ghost" style={{ flexGrow: 1 }} />
                <ActionButton label="Salvar" icon="checkmark-outline" onPress={saveSession} style={{ flexGrow: 1 }} />
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}
