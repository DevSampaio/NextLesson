import { useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { EmptyState } from "@/components/EmptyState";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { SegmentedControl } from "@/components/SegmentedControl";
import { TrackPanel } from "@/components/TrackPanel";
import { trackAccents, weekDays } from "@/constants/design";
import { useStudy } from "@/contexts/StudyContext";
import { StudyTrack, WeekDay } from "@/types/study";

type TrackForm = {
  name: string;
  kind: "curso" | "faculdade";
  whereStopped: string;
  progress: string;
  weekDays: WeekDay[];
  accent: string;
};

const emptyTrack: TrackForm = {
  name: "",
  kind: "curso",
  whereStopped: "",
  progress: "0",
  weekDays: [],
  accent: trackAccents[0]
};

export default function CoursesScreen() {
  const { state, colors, addTrack, updateTrack, deleteTrack, addStudyMinutes } = useStudy();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<StudyTrack | undefined>();
  const [form, setForm] = useState<TrackForm>(emptyTrack);

  const openNew = (): void => {
    setEditing(undefined);
    setForm(emptyTrack);
    setOpen(true);
  };

  const openEdit = (track: StudyTrack): void => {
    setEditing(track);
    setForm({
      name: track.name,
      kind: track.kind,
      whereStopped: track.whereStopped,
      progress: String(track.progress),
      weekDays: track.weekDays,
      accent: track.accent
    });
    setOpen(true);
  };

  const toggleDay = (day: WeekDay): void => {
    setForm((current) => ({
      ...current,
      weekDays: current.weekDays.includes(day) ? current.weekDays.filter((item) => item !== day) : [...current.weekDays, day]
    }));
  };

  const save = (): void => {
    if (!form.name.trim()) {
      Alert.alert("Nome obrigatório", "Dê um nome para o curso ou matéria.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      kind: form.kind,
      whereStopped: form.whereStopped.trim(),
      progress: Math.max(0, Math.min(100, Number(form.progress) || 0)),
      weekDays: form.weekDays,
      accent: form.accent
    };

    if (editing) {
      updateTrack({ ...payload, id: editing.id });
    } else {
      addTrack(payload);
    }

    setOpen(false);
  };

  return (
    <Screen>
      <Header title="Marcadores" eyebrow="Cursos & faculdade" action={<ActionButton label="Novo" icon="add" onPress={openNew} />} />
      {state.tracks.length ? (
        state.tracks.map((track) => <TrackPanel key={track.id} track={track} onEdit={() => openEdit(track)} onDelete={() => deleteTrack(track.id)} onQuickStudy={() => addStudyMinutes(25, track.id, `Bloco rápido: ${track.name}`)} />)
      ) : (
        <EmptyState title="Nenhum marcador" message="Cadastre cursos e matérias para salvar onde parou e montar a semana." icon="bookmark-outline" />
      )}

      <Modal animationType="slide" transparent visible={open} onRequestClose={() => setOpen(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.35)" }}>
          <View className="rounded-t-md px-5 pt-5" style={{ maxHeight: "92%", paddingBottom: Math.max(insets.bottom, 16), backgroundColor: colors.background }}>
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="min-w-0 flex-1 pr-3 text-2xl font-black" style={{ color: colors.text }}>
                {editing ? "Editar marcador" : "Novo marcador"}
              </Text>
              <Pressable onPress={() => setOpen(false)} className="h-10 w-10 items-center justify-center rounded-md" style={{ backgroundColor: colors.surface }}>
                <Text className="text-lg font-black" style={{ color: colors.text }}>
                  ×
                </Text>
              </Pressable>
            </View>
            <ScrollView className="-mx-1" contentContainerStyle={{ gap: 12, paddingHorizontal: 4, paddingBottom: 8 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <TextInput
                value={form.name}
                onChangeText={(name) => setForm((current) => ({ ...current, name }))}
                placeholder="Nome do curso ou matéria"
                placeholderTextColor={colors.muted}
                className="h-12 rounded-md px-3 text-base font-bold"
                style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
              />
              <SegmentedControl
                value={form.kind}
                onChange={(kind) => setForm((current) => ({ ...current, kind }))}
                options={[
                  { label: "Curso", value: "curso" },
                  { label: "Faculdade", value: "faculdade" }
                ]}
              />
              <TextInput
                value={form.whereStopped}
                onChangeText={(whereStopped) => setForm((current) => ({ ...current, whereStopped }))}
                placeholder="Onde parei: módulo, aula, tópico..."
                placeholderTextColor={colors.muted}
                multiline
                className="min-h-20 rounded-md px-3 py-3 text-base"
                style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
              />
              <TextInput
                value={form.progress}
                onChangeText={(progress) => setForm((current) => ({ ...current, progress }))}
                placeholder="Progresso em %"
                placeholderTextColor={colors.muted}
                keyboardType="number-pad"
                className="h-12 rounded-md px-3 text-base font-bold"
                style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
              />
              <View>
                <Text className="mb-2 text-xs font-black uppercase" style={{ color: colors.muted }}>
                  Dias de estudo
                </Text>
                <View className="flex-row gap-2">
                  {weekDays.map((day) => {
                    const selected = form.weekDays.includes(day.key);
                    return (
                      <Pressable key={day.key} onPress={() => toggleDay(day.key)} className="h-10 flex-1 items-center justify-center rounded-md" style={{ backgroundColor: selected ? form.accent : colors.surface }}>
                        <Text className="text-xs font-black" style={{ color: selected ? "#10151A" : colors.muted }}>
                          {day.short}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              <View className="flex-row gap-2">
                {trackAccents.map((accent) => (
                  <Pressable
                    key={accent}
                    accessibilityRole="button"
                    onPress={() => setForm((current) => ({ ...current, accent }))}
                    className="h-10 flex-1 rounded-md"
                    style={{ backgroundColor: accent, borderColor: form.accent === accent ? colors.text : "transparent", borderWidth: 3 }}
                  />
                ))}
              </View>
              <ActionButton label={editing ? "Salvar marcador" : "Criar marcador"} icon="save-outline" onPress={save} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}
