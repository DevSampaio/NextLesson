import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, ViewStyle } from "react-native";
import { useStudy } from "@/contexts/StudyContext";

type ActionButtonProps = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  tone?: "primary" | "secondary" | "ghost" | "danger";
  style?: ViewStyle;
};

export function ActionButton({ label, icon, onPress, tone = "primary", style }: ActionButtonProps) {
  const { colors } = useStudy();
  const backgroundColor = tone === "ghost" ? "transparent" : tone === "secondary" ? colors.secondary : tone === "danger" ? colors.primary : colors.text;
  const color = tone === "ghost" ? colors.text : tone === "secondary" ? "#10151A" : "#FFF8EA";

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-12 flex-row items-center justify-center gap-2 rounded-md px-4"
      style={({ pressed }) => [
        {
          backgroundColor,
          borderWidth: tone === "ghost" ? 1 : 0,
          borderColor: colors.border,
          opacity: pressed ? 0.72 : 1
        },
        style
      ]}
    >
      <Ionicons name={icon} size={18} color={color} />
      <Text className="min-w-0 shrink text-center text-sm font-black" style={{ color }}>
        {label}
      </Text>
    </Pressable>
  );
}
