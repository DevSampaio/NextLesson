import { ReactNode } from "react";
import { Text, View } from "react-native";
import { useStudy } from "@/contexts/StudyContext";

type HeaderProps = {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
};

export function Header({ eyebrow, title, action }: HeaderProps) {
  const { colors } = useStudy();

  return (
    <View className="mb-5 flex-row flex-wrap items-end justify-between gap-4">
      <View className="min-w-0 flex-1">
        {eyebrow ? (
          <Text className="mb-1 text-xs font-black uppercase tracking-widest" style={{ color: colors.primary }}>
            {eyebrow}
          </Text>
        ) : null}
        <Text className="text-4xl font-black leading-10" style={{ color: colors.text }}>
          {title}
        </Text>
      </View>
      {action ? <View className="flex-shrink-0">{action}</View> : null}
    </View>
  );
}
