import { Pressable, Text, View } from "react-native";
import { useStudy } from "@/contexts/StudyContext";

type Option<T extends string> = {
  label: string;
  value: T;
};

type SegmentedControlProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  const { colors } = useStudy();

  return (
    <View className="flex-row gap-1 rounded-md p-1" style={{ backgroundColor: colors.surface }}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            onPress={() => onChange(option.value)}
            className="min-h-10 flex-1 items-center justify-center rounded-md px-2"
            style={({ pressed }) => ({
              backgroundColor: selected ? colors.text : "transparent",
              opacity: pressed ? 0.75 : 1
            })}
          >
            <Text className="text-xs font-black" style={{ color: selected ? colors.background : colors.muted }}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
