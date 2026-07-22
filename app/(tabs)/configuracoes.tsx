import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButton } from "@/components/ActionButton";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { SegmentedControl } from "@/components/SegmentedControl";
import { useStudy } from "@/contexts/StudyContext";
import { ThemePreference } from "@/types/study";

export default function SettingsScreen() {
  const { state, colors, updateConfig, setTheme, colorMode, resetPreferences, resetAllData } = useStudy();
  const insets = useSafeAreaInsets();
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetText, setResetText] = useState("");

  const exportBackup = async (): Promise<void> => {
    await Clipboard.setStringAsync(JSON.stringify(state, null, 2));
    Alert.alert("Backup copiado", "Os dados foram copiados como JSON para a area de transferencia.");
  };

  const confirmRestorePreferences = (): void => {
    Alert.alert("Restaurar padrao?", "Isso vai restaurar apenas tema, notificacoes, metas e preferencias para o padrao. Registros, ofensiva e historico continuam salvos.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Restaurar", onPress: resetPreferences }
    ]);
  };

  const confirmResetAll = (): void => {
    if (resetText.trim().toUpperCase() !== "ZERAR") {
      Alert.alert("Confirmacao invalida", "Digite ZERAR para confirmar a exclusao de todos os dados.");
      return;
    }

    resetAllData();
    setResetText("");
    setResetModalOpen(false);
  };

  const closeResetModal = (): void => {
    setResetText("");
    setResetModalOpen(false);
  };

  return (
    <Screen>
      <Header title="Ajustes" eyebrow="Seu ritmo" />

      <View className="mb-5 rounded-md p-4" style={{ backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
        <Text className="mb-2 text-lg font-black" style={{ color: colors.text }}>
          Meta minima diaria
        </Text>
        <Text className="mb-4 text-sm font-bold leading-5" style={{ color: colors.muted }}>
          Um dia so conta para a ofensiva quando soma pelo menos esta quantidade de minutos.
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
          Reserva para dias de imprevisto. No MVP ela fica visivel para controle manual.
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
          Exporta tarefas, marcadores, agenda, registros de estudo e preferencias em JSON.
        </Text>
        <ActionButton label="Copiar JSON" icon="download-outline" onPress={exportBackup} tone="secondary" />
      </View>

      <View className="mt-5 rounded-md p-4" style={{ backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
        <Text className="mb-2 text-lg font-black" style={{ color: colors.text }}>
          Restaurar app para o padrao
        </Text>
        <Text className="mb-4 text-sm font-bold leading-5" style={{ color: colors.muted }}>
          Reverte somente preferencias e configuracoes. Seus registros, historico e ofensiva continuam intactos.
        </Text>
        <ActionButton label="Restaurar padrao" icon="refresh-outline" onPress={confirmRestorePreferences} tone="ghost" />
      </View>

      <View className="mt-5 rounded-md p-4" style={{ backgroundColor: colors.elevated, borderColor: colors.primary, borderWidth: 2 }}>
        <Text className="mb-2 text-lg font-black" style={{ color: colors.primary }}>
          Zerar tudo
        </Text>
        <Text className="mb-4 text-sm font-bold leading-5" style={{ color: colors.text }}>
          Apaga registros, ofensiva, historico, estatisticas, tarefas, cursos e preferencias. Esta acao e irreversivel.
        </Text>
        <ActionButton label="Apagar todos os dados" icon="trash-outline" onPress={() => setResetModalOpen(true)} tone="danger" />
      </View>

      <Modal animationType="slide" transparent visible={resetModalOpen} onRequestClose={closeResetModal}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.45)" }}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "flex-end", paddingTop: insets.top + 24 }} keyboardShouldPersistTaps="handled">
            <View className="rounded-t-md p-5" style={{ backgroundColor: colors.background, paddingBottom: insets.bottom + 20 }}>
              <Text className="text-xl font-black" style={{ color: colors.primary }}>
                Apagar todos os dados?
              </Text>
              <Text className="mt-3 text-sm font-bold leading-5" style={{ color: colors.text }}>
                Isso remove todas as informacoes do usuario e deixa o app como se tivesse sido instalado agora. Para confirmar, digite ZERAR.
              </Text>
              <TextInput
                autoCapitalize="characters"
                value={resetText}
                onChangeText={setResetText}
                placeholder="Digite ZERAR"
                placeholderTextColor={colors.muted}
                className="mt-4 h-12 rounded-md px-3 text-base font-black"
                style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.primary, borderWidth: 1 }}
              />
              <View className="mt-4 flex-row flex-wrap gap-2">
                <ActionButton label="Cancelar" icon="close-outline" onPress={closeResetModal} tone="ghost" style={{ flexGrow: 1 }} />
                <ActionButton label="Zerar agora" icon="trash-outline" onPress={confirmResetAll} tone="danger" style={{ flexGrow: 1 }} />
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}
