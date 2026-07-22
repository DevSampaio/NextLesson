import { AppConfig, StreakStats, StudySession } from "@/types/study";
import { addDays, todayKey } from "@/utils/date";

function minutesByDate(sessions: StudySession[]): Map<string, number> {
  return sessions.reduce((map, session) => {
    map.set(session.date, (map.get(session.date) ?? 0) + session.minutes);
    return map;
  }, new Map<string, number>());
}

function hasMetGoal(map: Map<string, number>, dateKey: string, goal: number): boolean {
  return (map.get(dateKey) ?? 0) >= goal;
}

export function calculateStreak(sessions: StudySession[], config: AppConfig): StreakStats {
  const goal = Math.max(1, config.minimumGoalMinutes);
  const totals = minutesByDate(sessions);
  const today = todayKey();
  const calculatedTodayMinutes = totals.get(today) ?? 0;
  const todayMinutes = config.manualTodayMinutes ?? calculatedTodayMinutes;
  const studiedToday = todayMinutes >= goal;
  let cursor = studiedToday ? today : addDays(today, -1);
  let current = 0;

  while (hasMetGoal(totals, cursor, goal)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  const studiedDates = [...totals.entries()]
    .filter(([, minutes]) => minutes >= goal)
    .map(([date]) => date)
    .sort();

  let bestFromSessions = 0;
  let running = 0;
  let previous: string | undefined;

  for (const date of studiedDates) {
    running = previous && addDays(previous, 1) === date ? running + 1 : 1;
    bestFromSessions = Math.max(bestFromSessions, running);
    previous = date;
  }

  const displayedCurrent = config.manualCurrentStreak ?? current;

  return {
    current: displayedCurrent,
    best: Math.max(config.bestStreak, bestFromSessions, displayedCurrent),
    studiedToday,
    todayMinutes
  };
}
