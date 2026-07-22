import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { kindLabels, priorityTone } from "@/constants/design";
import { useStudy } from "@/contexts/StudyContext";
import { Task } from "@/types/study";
import { daysUntil, formatShortDate } from "@/utils/date";
import { IconButton } from "@/components/IconButton";

type TaskItemProps = {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

function deadlineCopy(task: Task): string {
  const days = daysUntil(task.dueDate);

  if (days === null) {
    return "Sem prazo";
  }

  if (days < 0) {
    return `${Math.abs(days)}d atrasada`;
  }

  if (days === 0) {
    return "Hoje";
  }

  return `${formatShortDate(task.dueDate)} · ${days}d`;
}

export function TaskItem({ task, onToggle, onEdit, onDelete }: TaskItemProps) {
  const { colors } = useStudy();

  return (
    <View
      className="mb-3 overflow-hidden rounded-md"
      style={{
        backgroundColor: colors.elevated,
        borderColor: colors.border,
        borderWidth: 1,
        transform: [{ rotate: task.completed ? "-0.4deg" : "0.6deg" }]
      }}
    >
      <View className="absolute bottom-0 left-0 top-0 w-2" style={{ backgroundColor: priorityTone[task.priority] }} />
      <View className="gap-3 p-4 pl-5">
        <View className="flex-row items-start gap-3">
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: task.completed }}
            onPress={onToggle}
            className="mt-1 h-8 w-8 items-center justify-center rounded-md"
            style={{ backgroundColor: task.completed ? colors.success : colors.surface }}
          >
            <Ionicons name={task.completed ? "checkmark" : "ellipse-outline"} size={18} color={task.completed ? "#10151A" : colors.muted} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-lg font-black leading-6" style={{ color: task.completed ? colors.muted : colors.text, textDecorationLine: task.completed ? "line-through" : "none" }}>
              {task.title}
            </Text>
            <Text className="mt-1 text-sm leading-5" style={{ color: colors.muted }}>
              {task.description || "Sem descrição"}
            </Text>
          </View>
        </View>
        <View className="gap-3">
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="rounded-sm px-2 py-1 text-xs font-black" style={{ backgroundColor: colors.surface, color: colors.text }}>
              {kindLabels[task.kind]}
            </Text>
            {task.subject ? (
              <Text className="max-w-full rounded-sm px-2 py-1 text-xs font-black" style={{ backgroundColor: colors.surface, color: colors.tertiary }}>
                {task.subject}
              </Text>
            ) : null}
            <Text className="rounded-sm px-2 py-1 text-xs font-black" style={{ backgroundColor: colors.surface, color: priorityTone[task.priority] }}>
              {deadlineCopy(task)}
            </Text>
          </View>
          <View className="flex-row justify-end gap-2">
            <IconButton icon="create-outline" label="Editar tarefa" onPress={onEdit} />
            <IconButton icon="trash-outline" label="Excluir tarefa" onPress={onDelete} />
          </View>
        </View>
      </View>
    </View>
  );
}
