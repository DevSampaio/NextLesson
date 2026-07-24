import { PropsWithChildren, useEffect, useState } from "react";
import { Keyboard, KeyboardAvoidingView, Modal, Platform, StyleProp, useWindowDimensions, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useStudy } from "@/contexts/StudyContext";

type KeyboardBottomSheetProps = PropsWithChildren<{
  visible: boolean;
  onRequestClose: () => void;
  overlayColor?: string;
  sheetStyle?: StyleProp<ViewStyle>;
}>;

function useAndroidKeyboardOverlap(): number {
  const { height } = useWindowDimensions();
  const [keyboardTop, setKeyboardTop] = useState<number | undefined>();

  useEffect(() => {
    if (Platform.OS !== "android") {
      return;
    }

    const showSubscription = Keyboard.addListener("keyboardDidShow", (event) => {
      setKeyboardTop(event.endCoordinates.screenY);
    });
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardTop(undefined);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  if (Platform.OS !== "android" || keyboardTop === undefined) {
    return 0;
  }

  return Math.max(0, height - keyboardTop);
}

export function KeyboardBottomSheet({ children, visible, onRequestClose, overlayColor = "rgba(0,0,0,0.35)", sheetStyle }: KeyboardBottomSheetProps) {
  const { colors } = useStudy();
  const insets = useSafeAreaInsets();
  const androidKeyboardOverlap = useAndroidKeyboardOverlap();

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onRequestClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
        className="flex-1 justify-end"
        style={{ backgroundColor: overlayColor, paddingBottom: androidKeyboardOverlap }}
      >
        <View
          className="rounded-t-md px-5 pt-5"
          style={[{ maxHeight: "92%", paddingBottom: Math.max(insets.bottom, 16), backgroundColor: colors.background }, sheetStyle]}
        >
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
