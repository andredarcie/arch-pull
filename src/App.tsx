import { useCallback, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { record, today as localDay } from "./studio/storage";
import { mapToCards, type DailyTheme } from "./lib/theme";
import { CalendarScreen } from "./components/CalendarScreen";
import { ArchiveScreen } from "./components/ArchiveScreen";
import { SwipeCard } from "./components/SwipeCard";
import { ScoreScreen } from "./components/ScoreScreen";
import type { Card, Pair } from "./data/pairs";
import { isPair } from "./data/pairs";
import { config } from "./config";
import type { ThemeCategory } from "./lib/theme";
import {
  resolveReview,
  recordWrongPairs,
  hasWeaknesses,
  buildWeaknessSession,
  WEAKNESS_SESSION_TITLE,
} from "./lib/weaknesses";

type Screen = "calendar" | "archive" | "game" | "score";

const PASS_THRESHOLD = config.passThreshold;
const ACTIVITY_KEY = "archpull-activity";

function loadActivity(): string[] {
  try {
    const saved = localStorage.getItem(ACTIVITY_KEY);
    return saved ? (JSON.parse(saved) as string[]) : [];
  } catch {
    return [];
  }
}

function recordToday(current: string[]): string[] {
  const today = localDay();
  if (current.includes(today)) return current;
  const updated = [...current, today];
  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(updated));
  } catch {
    return current;
  }
  return updated;
}

function App({
  theme,
  review = false,
}: {
  theme?: DailyTheme;
  review?: boolean;
}) {
  const playing = !!theme || review;
  const [screen, setScreen] = useState<Screen>(playing ? "game" : "calendar");
  const [cards, setCards] = useState<Card[]>(() =>
    theme ? mapToCards(theme) : review ? buildWeaknessSession() : [],
  );
  const [wrongPairs, setWrongPairs] = useState<Pair[]>([]);
  const [finalScore, setFinalScore] = useState(0);
  const [finalMaxCombo, setFinalMaxCombo] = useState(0);
  const [finalElapsed, setFinalElapsed] = useState(0);
  const [themeTitle, setThemeTitle] = useState(
    theme?.title ?? (review ? WEAKNESS_SESSION_TITLE : ""),
  );
  const [themeCategory, setThemeCategory] = useState<ThemeCategory | undefined>(
    theme?.category,
  );
  const [isWeaknessSession, setIsWeaknessSession] = useState(review);
  const [gameStartedAt, setGameStartedAt] = useState<number | null>(() =>
    playing ? Date.now() : null,
  );
  const [activeDays, setActiveDays] = useState<string[]>(loadActivity);
  const [weaknessExists, setWeaknessExists] = useState(() => hasWeaknesses());

  const goToCalendar = useCallback(() => setScreen("calendar"), []);
  const goToArchive = useCallback(() => setScreen("archive"), []);

  const startWeaknessReview = useCallback(() => {
    const cards = buildWeaknessSession();
    if (cards.length === 0) return;
    setCards(cards);
    setThemeTitle(WEAKNESS_SESSION_TITLE);
    setThemeCategory(undefined);
    setIsWeaknessSession(true);
    setGameStartedAt(Date.now());
    setScreen("game");
  }, []);

  const startTheme = useCallback(
    (themeCards: Card[], title: string, category?: ThemeCategory) => {
      setCards(themeCards);
      setThemeTitle(title);
      setThemeCategory(category);
      setIsWeaknessSession(false);
      setGameStartedAt(Date.now());
      setScreen("game");
    },
    [],
  );

  const finishGame = useCallback(
    (score: number, wrong: Pair[], maxCombo: number) => {
      record({
        id: "cards",
        date: localDay(),
        title: themeTitle,
        score,
        total: score + wrong.length,
        seconds: gameStartedAt
          ? Math.round((Date.now() - gameStartedAt) / 1000)
          : 0,
      });
      setFinalScore(score);
      setWrongPairs(wrong);
      setFinalMaxCombo(maxCombo);
      setFinalElapsed(
        gameStartedAt ? Math.round((Date.now() - gameStartedAt) / 1000) : 0,
      );
      setActiveDays((prev) => recordToday(prev));
      if (isWeaknessSession) {
        resolveReview(
          cards.filter(isPair).slice(0, score + wrong.length),
          wrong,
        );
        setWeaknessExists(hasWeaknesses());
      } else {
        recordWrongPairs(wrong, themeTitle);
        if (wrong.length > 0) setWeaknessExists(true);
      }
      setScreen("score");
    },
    [gameStartedAt, isWeaknessSession, themeTitle, cards],
  );

  const pairCount = cards.filter(isPair).length;
  const passed = pairCount > 0 && finalScore / pairCount >= PASS_THRESHOLD;

  return (
    <div className="app">
      <AnimatePresence mode="wait">
        {screen === "calendar" && (
          <CalendarScreen
            key="calendar"
            activeDays={activeDays}
            onStart={startTheme}
            onArchive={goToArchive}
            onReviewWeaknesses={startWeaknessReview}
            hasWeaknesses={weaknessExists}
          />
        )}
        {screen === "archive" && (
          <ArchiveScreen
            key="archive"
            onStart={startTheme}
            onBack={goToCalendar}
          />
        )}
        {screen === "game" && (
          <SwipeCard key="game" cards={cards} onFinish={finishGame} />
        )}
        {screen === "score" && (
          <ScoreScreen
            key="score"
            score={finalScore}
            total={pairCount}
            wrongPairs={wrongPairs}
            onRestart={goToCalendar}
            nodeTitle={themeTitle}
            category={themeCategory}
            passed={passed}
            maxCombo={finalMaxCombo}
            elapsedSeconds={finalElapsed}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
