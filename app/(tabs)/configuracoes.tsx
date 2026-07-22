import * as Clipboard from "expo-clipboard";
import { Alert, Pressable, Text, View } from "react-native";
import { ActionButton } from "@/components/ActionButton";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { SegmentedControl } from "@/components/SegmentedControl";
import { useStudy } from "@/contexts/StudyContext";
import { ThemePreference } from "@/types/study";

export default function SettingsScreen() {
  const { state, colors, updateConfig, setTheme, colorMode } = useStudy();

  const exportBackup = async (): Promise<void> => {
    await Clipboard.setStringAsync(JSON.stringify(state, null, 2));
    Alert.alert("Backup copiado", "Os dados foram copiados como JSON para a área de transferência.");
  };

  return (
    <Screen>
      <Header title="Ajustes" eyebrow="Seu ritmo" />

      <View className="mb-5 rounded-md p-4" style={{ backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
        <Text className="mb-2 text-lg font-black" style={{ color: colors.text }}>
          Meta mínima diária
        </Text>
        <Text className="mb-4 text-sm font-bold leading-5" style={{ color: colors.muted }}>
          Um dia só conta para a ofensiva quando soma pelo menos esta quantidade de minutos.
        </Text>
        <View className="flex-row flex-wrap items-center gap-3">
          <Pressable
            onPress={() => updateConfig({ minimumGoalMinutes: Math.max(10, state.config.minimumGoalMinutes - 10) })}
            className="h-12 w-12 items-center justify-center rounded-md"
            style={{ backgroundColor: colors.surface }}
          >
            <Text className="text-2xl font-black" style={{ color: colors.text }}>
              -
            </Text>
          </Pressable>
          <View className="min-w-32 flex-1 items-center rounded-md p-4" style={{ backgroundColor: colors.text }}>
            <Text className="text-4xl font-black" style={{ color: colors.background }}>
              {state.config.minimumGoalMinutes}
            </Text>
            <Text className="text-xs font-black uppercase" style={{ color: colors.primary }}>
              minutos
            </Text>
          </View>
          <Pressable onPress={() => updateConfig({ minimumGoalMinutes: state.config.minimumGoalMinutes + 10 })} className="h-12 w-12 items-center justify-center rounded-md" style={{ backgroundColor: colors.surface }}>
            <Text className="text-2xl font-black" style={{ color: colors.text }}>
              +
            </Text>
          </Pressable>
        </View>
      </View>

      <View className="mb-5 rounded-md p-4" style={{ backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
        <Text className="mb-3 text-lg font-black" style={{ color: colors.text }}>
          Tema
        </Text>
        <SegmentedControl<ThemePreference>
          value={state.config.theme}
          onChange={setTheme}
          options={[
            { label: "Sistema", value: "sistema" },
            { label: "Claro", value: "claro" },
            { label: "Escuro", value: "escuro" }
          ]}
        />
        <Text className="mt-3 text-sm font-bold" style={{ color: colors.muted }}>
          Ativo agora: {colorMode === "dark" ? "escuro" : "claro"}
        </Text>
      </View>

      <View className="mb-5 rounded-md p-4" style={{ backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
        <Text className="mb-2 text-lg font-black" style={{ color: colors.text }}>
          Congelamento de ofensiva
        </Text>
        <Text className="mb-4 text-sm font-bold leading-5" style={{ color: colors.muted }}>
          Reserva para dias de imprevisto. No MVP ela fica visível para controle manual.
        </Text>
        <View className="flex-row flex-wrap items-center gap-3">
          <ActionButton label="-1" icon="remove" onPress={() => updateConfig({ streakFreezeAvailable: Math.max(0, state.config.streakFreezeAvailable - 1) })} tone="ghost" style={{ flex: 1 }} />
          <Text className="min-w-12 text-center text-4xl font-black" style={{ color: colors.text }}>
            {state.config.streakFreezeAvailable}
          </Text>
          <ActionButton label="+1" icon="add" onPress={() => updateConfig({ streakFreezeAvailable: state.config.streakFreezeAvailable + 1 })} tone="secondary" style={{ flex: 1 }} />
        </View>
      </View>

      <View className="rounded-md p-4" style={{ backgroundColor: colors.text }}>
        <Text className="mb-2 text-lg font-black" style={{ color: colors.background }}>
          Backup local
        </Text>
        <Text className="mb-4 text-sm font-bold leading-5" style={{ color: colors.background }}>
          Exporta tarefas, marcadores, agenda, registros de estudo e preferências em JSON.
        </Text>
        <ActionButton label="Copiar JSON" icon="download-outline" onPress={exportBackup} tone="secondary" />
      </View>
    </Screen>
  );
}
