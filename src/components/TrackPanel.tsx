import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { kindLabels, weekDays } from "@/constants/design";
import { useStudy } from "@/contexts/StudyContext";
import { StudyTrack } from "@/types/study";
import { ProgressBar } from "@/components/ProgressBar";
import { IconButton } from "@/components/IconButton";

type TrackPanelProps = {
  track: StudyTrack;
  onEdit: () => void;
  onDelete: () => void;
  onQuickStudy?: () => void;
};

export function TrackPanel({ track, onEdit, onDelete, onQuickStudy }: TrackPanelProps) {
  const { colors } = useStudy();

  return (
    <View
      className="mb-4 rounded-md p-4"
      style={{
        backgroundColor: colors.elevated,
        borderColor: colors.border,
        borderWidth: 1,
        transform: [{ rotate: track.kind === "faculdade" ? "-0.7deg" : "0.5deg" }]
      }}
    >
      <View className="mb-3 flex-row flex-wrap items-start gap-3">
        <View className="h-12 w-4 rounded-sm" style={{ backgroundColor: track.accent }} />
        <View className="min-w-0 flex-1">
          <Text className="text-xl font-black" style={{ color: colors.text }}>
            {track.name}
          </Text>
          <Text className="mt-1 text-xs font-black uppercase" style={{ color: colors.muted }}>
            {kindLabels[track.kind]}
          </Text>
        </View>
        <View className="flex-row gap-2">
          <IconButton icon="create-outline" label="Editar marcador" onPress={onEdit} />
          <IconButton icon="trash-outline" label="Excluir curso ou matéria" onPress={onDelete} />
        </View>
      </View>
      <View className="mb-4 rounded-md p-3" style={{ backgroundColor: colors.surface }}>
        <Text className="mb-1 text-xs font-black uppercase" style={{ color: track.accent }}>
          Onde parei
        </Text>
        <Text className="text-base font-bold leading-5" style={{ color: colors.text }}>
          {track.whereStopped || "Sem marcador ainda"}
        </Text>
      </View>
      <ProgressBar value={track.progress / 100} label={`${track.progress}% concluído`} accent={track.accent} />
      <View className="mt-4 flex-row items-center justify-between gap-2">
        <View className="min-w-0 flex-1 flex-row justify-between gap-1">
          {weekDays.map((day) => (
            <View
              key={day.key}
              className="h-8 w-7 items-center justify-center rounded-sm"
              style={{ backgroundColor: track.weekDays.includes(day.key) ? track.accent : colors.surface }}
            >
              <Text className="text-xs font-black" style={{ color: track.weekDays.includes(day.key) ? "#10151A" : colors.muted }}>
                {day.short}
              </Text>
            </View>
          ))}
        </View>
        {onQuickStudy ? (
          <Pressable
            accessibilityRole="button"
            onPress={onQuickStudy}
            className="h-10 w-10 items-center justify-center rounded-md"
            style={({ pressed }) => ({ backgroundColor: colors.text, opacity: pressed ? 0.75 : 1 })}
          >
            <Ionicons name="timer-outline" size={19} color={colors.background} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
