import { Text, View } from "react-native";
import { EmptyState } from "@/components/EmptyState";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { IconButton } from "@/components/IconButton";
import { weekDays } from "@/constants/design";
import { useStudy } from "@/contexts/StudyContext";
import { StudyTrack, WeekDay } from "@/types/study";

function toggleTrackDay(track: StudyTrack, day: WeekDay): StudyTrack {
  return {
    ...track,
    weekDays: track.weekDays.includes(day) ? track.weekDays.filter((item) => item !== day) : [...track.weekDays, day]
  };
}

export default function AgendaScreen() {
  const { state, colors, updateTrack } = useStudy();

  return (
    <Screen>
      <Header title="Agenda" eyebrow="Semana de estudo" />
      {state.tracks.length ? (
        <>
          <View className="mb-5 gap-3">
            {weekDays.map((day) => {
              const tracks = state.tracks.filter((track) => track.weekDays.includes(day.key));
              return (
                <View key={day.key} className="rounded-md p-4" style={{ backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
                  <View className="mb-3 flex-row flex-wrap items-center justify-between gap-2">
                    <Text className="min-w-0 flex-1 text-lg font-black" style={{ color: colors.text }}>
                      {day.label}
                    </Text>
                    <Text className="text-xs font-black uppercase" style={{ color: colors.muted }}>
                      {tracks.length} bloco(s)
                    </Text>
                  </View>
                  <View className="gap-2">
                    {tracks.length ? (
                      tracks.map((track) => (
                        <View key={track.id} className="flex-row items-center gap-3 rounded-md p-3" style={{ backgroundColor: colors.surface }}>
                          <View className="h-8 w-3 rounded-sm" style={{ backgroundColor: track.accent }} />
                          <View className="min-w-0 flex-1">
                            <Text className="font-black" style={{ color: colors.text }}>
                              {track.name}
                            </Text>
                            <Text className="text-xs font-bold" style={{ color: colors.muted }}>
                              {track.whereStopped || "Sem marcador"}
                            </Text>
                          </View>
                        </View>
                      ))
                    ) : (
                      <Text className="text-sm font-bold" style={{ color: colors.muted }}>
                        Nenhum estudo fixo para este dia.
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>

          <Text className="mb-3 text-xl font-black" style={{ color: colors.text }}>
            Ajustar dias
          </Text>
          <View className="gap-4">
            {state.tracks.map((track) => (
              <View key={track.id} className="rounded-md p-4" style={{ backgroundColor: colors.elevated, borderColor: colors.border, borderWidth: 1 }}>
                <View className="mb-3 flex-row items-center gap-3">
                  <View className="h-8 w-3 rounded-sm" style={{ backgroundColor: track.accent }} />
                  <Text className="min-w-0 flex-1 text-lg font-black" style={{ color: colors.text }}>
                    {track.name}
                  </Text>
                </View>
                <View className="flex-row flex-wrap gap-2">
                  {weekDays.map((day) => (
                    <IconButton key={day.key} icon={track.weekDays.includes(day.key) ? "checkmark" : "add"} label={`${day.label} para ${track.name}`} selected={track.weekDays.includes(day.key)} onPress={() => updateTrack(toggleTrackDay(track, day.key))} />
                  ))}
                </View>
              </View>
            ))}
          </View>
        </>
      ) : (
        <EmptyState title="Sem itens para agendar" message="Crie um curso ou matéria primeiro; a agenda usa esses marcadores." icon="calendar-outline" />
      )}
    </Screen>
  );
}
