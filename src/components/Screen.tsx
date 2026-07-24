import { PropsWithChildren } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useStudy } from "@/contexts/StudyContext";

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
}>;

export function Screen({ children, scroll = true }: ScreenProps) {
  const { colors } = useStudy();
  const insets = useSafeAreaInsets();
  const bottomSpace = insets.bottom + 104;
  const keyboardBehavior = Platform.OS === "ios" ? "padding" : undefined;

  if (!scroll) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "left", "right"]} style={{ backgroundColor: colors.background }}>
        <KeyboardAvoidingView className="flex-1" behavior={keyboardBehavior}>
          <View className="flex-1 px-5 pt-2" style={{ paddingBottom: bottomSpace }}>
            {children}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top", "left", "right"]} style={{ backgroundColor: colors.background }}>
      <KeyboardAvoidingView className="flex-1" behavior={keyboardBehavior}>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: bottomSpace }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
