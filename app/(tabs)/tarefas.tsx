import { useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { EmptyState } from "@/components/EmptyState";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { SegmentedControl } from "@/components/SegmentedControl";
import { TaskItem } from "@/components/TaskItem";
import { kindLabels, priorityLabels } from "@/constants/design";
import { useStudy } from "@/contexts/StudyContext";
import { Priority, StudyKind, Task } from "@/types/study";
import { todayKey } from "@/utils/date";

type Filter = "todas" | StudyKind;

type TaskForm = {
  title: string;
  description: string;
  kind: StudyKind;
  subject: string;
  trackId?: string;
  priority: Priority;
  dueDate: string;
};

const emptyForm: TaskForm = {
  title: "",
  description: "",
  kind: "curso",
  subject: "",
  priority: "media",
  dueDate: todayKey()
};

export default function TasksScreen() {
  const { state, colors, addTask, updateTask, toggleTask, deleteTask } = useStudy();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>("todas");
  const [form, setForm] = useState<TaskForm>(emptyForm);
  const [editing, setEditing] = useState<Task | undefined>();
  const [open, setOpen] = useState(false);

  const tasks = useMemo(() => {
    const filtered = filter === "todas" ? state.tasks : state.tasks.filter((task) => task.kind === filter);
    return [...filtered].sort((a, b) => Number(a.completed) - Number(b.completed) || (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));
  }, [filter, state.tasks]);

  const openNew = (): void => {
    setEditing(undefined);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (task: Task): void => {
    setEditing(task);
    setForm({
      title: task.title,
      description: task.description,
      kind: task.kind,
      subject: task.subject ?? "",
      trackId: task.trackId,
      priority: task.priority,
      dueDate: task.dueDate ?? todayKey()
    });
    setOpen(true);
  };

  const save = (): void => {
    if (!form.title.trim()) {
      Alert.alert("Título obrigatório", "Dê um nome curto para a tarefa.");
      return;
    }

    if (form.kind === "faculdade" && !form.subject.trim()) {
      Alert.alert("Matéria obrigatória", "Tarefas da faculdade precisam de matéria ou disciplina.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      kind: form.kind,
      subject: form.kind === "faculdade" ? form.subject.trim() : undefined,
      trackId: form.kind === "curso" ? form.trackId : undefined,
      priority: form.priority,
      dueDate: form.dueDate.trim() || undefined
    };

    if (editing) {
      updateTask({ ...editing, ...payload });
    } else {
      addTask(payload);
    }

    setOpen(false);
  };

  return (
    <Screen>
      <Header title="Tarefas" eyebrow="Poucos toques" action={<ActionButton label="Nova" icon="add" onPress={openNew} />} />
      <SegmentedControl
        value={filter}
        onChange={setFilter}
        options={[
          { label: "Todas", value: "todas" },
          { label: "Curso", value: "curso" },
          { label: "Faculdade", value: "faculdade" },
          { label: "Pessoal", value: "pessoal" }
        ]}
      />
      <View className="mt-5">
        {tasks.length ? (
          tasks.map((task) => <TaskItem key={task.id} task={task} onToggle={() => toggleTask(task.id)} onEdit={() => openEdit(task)} onDelete={() => deleteTask(task.id)} />)
        ) : (
          <EmptyState title="Lista limpa" message="Crie uma tarefa com tipo, prioridade e prazo quando algo entrar no radar." icon="checkbox-outline" />
        )}
      </View>

      <Modal animationType="slide" transparent visible={open} onRequestClose={() => setOpen(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.35)" }}>
          <View className="rounded-t-md px-5 pt-5" style={{ maxHeight: "92%", paddingBottom: Math.max(insets.bottom, 16), backgroundColor: colors.background }}>
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="min-w-0 flex-1 pr-3 text-2xl font-black" style={{ color: colors.text }}>
                {editing ? "Editar tarefa" : "Nova tarefa"}
              </Text>
              <Pressable onPress={() => setOpen(false)} className="h-10 w-10 items-center justify-center rounded-md" style={{ backgroundColor: colors.surface }}>
                <Text className="text-lg font-black" style={{ color: colors.text }}>
                  ×
                </Text>
              </Pressable>
            </View>
            <ScrollView className="-mx-1" contentContainerStyle={{ gap: 12, paddingHorizontal: 4, paddingBottom: 8 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <TextInput
                value={form.title}
                onChangeText={(title) => setForm((current) => ({ ...current, title }))}
                placeholder="Título"
                placeholderTextColor={colors.muted}
                className="h-12 rounded-md px-3 text-base font-bold"
                style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
              />
              <TextInput
                value={form.description}
                onChangeText={(description) => setForm((current) => ({ ...current, description }))}
                placeholder="Descrição curta"
                placeholderTextColor={colors.muted}
                multiline
                className="min-h-20 rounded-md px-3 py-3 text-base"
                style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
              />
              <SegmentedControl
                value={form.kind}
                onChange={(kind) => setForm((current) => ({ ...current, kind }))}
                options={[
                  { label: kindLabels.curso, value: "curso" },
                  { label: kindLabels.faculdade, value: "faculdade" },
                  { label: kindLabels.pessoal, value: "pessoal" }
                ]}
              />
              {form.kind === "faculdade" ? (
                <TextInput
                  value={form.subject}
                  onChangeText={(subject) => setForm((current) => ({ ...current, subject }))}
                  placeholder="Matéria obrigatória"
                  placeholderTextColor={colors.muted}
                  className="h-12 rounded-md px-3 text-base font-bold"
                  style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
                />
              ) : null}
              {form.kind === "curso" ? (
                <View className="flex-row flex-wrap gap-2">
                  {state.tracks
                    .filter((track) => track.kind === "curso")
                    .map((track) => {
                      const selected = form.trackId === track.id;
                      return (
                        <Pressable key={track.id} onPress={() => setForm((current) => ({ ...current, trackId: track.id }))} className="rounded-md px-3 py-2" style={{ backgroundColor: selected ? track.accent : colors.surface }}>
                          <Text className="text-xs font-black" style={{ color: selected ? "#10151A" : colors.text }}>
                            {track.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                </View>
              ) : null}
              <SegmentedControl
                value={form.priority}
                onChange={(priority) => setForm((current) => ({ ...current, priority }))}
                options={[
                  { label: priorityLabels.baixa, value: "baixa" },
                  { label: priorityLabels.media, value: "media" },
                  { label: priorityLabels.alta, value: "alta" }
                ]}
              />
              <TextInput
                value={form.dueDate}
                onChangeText={(dueDate) => setForm((current) => ({ ...current, dueDate }))}
                placeholder="Prazo: AAAA-MM-DD"
                placeholderTextColor={colors.muted}
                className="h-12 rounded-md px-3 text-base font-bold"
                style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: 1 }}
              />
              <ActionButton label={editing ? "Salvar mudanças" : "Criar tarefa"} icon="save-outline" onPress={save} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}
