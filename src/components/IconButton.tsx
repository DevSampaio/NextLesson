import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";
import { useStudy } from "@/contexts/StudyContext";

type IconButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  selected?: boolean;
};

export function IconButton({ icon, label, onPress, selected = false }: IconButtonProps) {
  const { colors } = useStudy();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-md"
      style={({ pressed }) => ({
        backgroundColor: selected ? colors.primary : colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        opacity: pressed ? 0.7 : 1
      })}
    >
      <Ionicons name={icon} size={20} color={selected ? "#FFF8EA" : colors.text} />
    </Pressable>
  );
}
