import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { useStudy } from "@/contexts/StudyContext";

type EmptyStateProps = {
  title: string;
  message: string;
  icon?: keyof typeof Ionicons.glyphMap;
};

export function EmptyState({ title, message, icon = "sparkles-outline" }: EmptyStateProps) {
  const { colors } = useStudy();

  return (
    <View className="items-center rounded-md p-6" style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }}>
      <Ionicons name={icon} size={28} color={colors.primary} />
      <Text className="mt-3 text-center text-lg font-black" style={{ color: colors.text }}>
        {title}
      </Text>
      <Text className="mt-1 text-center text-sm leading-5" style={{ color: colors.muted }}>
        {message}
      </Text>
    </View>
  );
}
