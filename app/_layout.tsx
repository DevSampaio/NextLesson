import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StudyProvider, useStudy } from "@/contexts/StudyContext";

function RootStack() {
  const { colorMode, colors } = useStudy();

  return (
    <>
      <StatusBar style={colorMode === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

export default function RootLayout() {
  return (
    <StudyProvider>
      <RootStack />
    </StudyProvider>
  );
}
