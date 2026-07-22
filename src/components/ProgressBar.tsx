import { Text, View } from "react-native";
import type { DimensionValue } from "react-native";
import { useStudy } from "@/contexts/StudyContext";

type ProgressBarProps = {
  value: number;
  label?: string;
  accent?: string;
};

export function ProgressBar({ value, label, accent }: ProgressBarProps) {
  const { colors } = useStudy();
  const width = `${Math.max(0, Math.min(100, value * 100))}%` as DimensionValue;

  return (
    <View>
      {label ? (
        <Text className="mb-2 text-xs font-bold" style={{ color: colors.muted }}>
          {label}
        </Text>
      ) : null}
      <View className="h-3 overflow-hidden rounded-sm" style={{ backgroundColor: colors.border }}>
        <View className="h-full rounded-sm" style={{ width, backgroundColor: accent ?? colors.primary }} />
      </View>
    </View>
  );
}
