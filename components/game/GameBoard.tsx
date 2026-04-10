"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { DailyResponse, GameStatus, GuessResult } from "@/types";
import { getSessionToken, getStreak, recordLoss, recordWin } from "@/lib/session";

import GuessInput from "./GuessInput";
import GuessTable from "./GuessTable";
import ResultScreen from "./ResultScreen";
import SilhouetteImage from "./SilhouetteImage";

const MAX_GUESSES = 6;

interface GameBoardProps {
  onStreakChange: (streak: number) => void;
}

export default function GameBoard({ onStreakChange }: GameBoardProps) {
  const [daily, setDaily] = useState<DailyResponse | null>(null);
  const [guesses, setGuesses] = useState<GuessResult[]>([]);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [latestGuessIndex, setLatestGuessIndex] = useState(-1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<{
    name: string;
    image_url: string | null;
  } | null>(null);
  const [shaking, setShaking] = useState(false);
  const [guessing, setGuessing] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  // Load daily product and restore session
  useEffect(() => {
    async function init() {
      try {
        const res = await fetch("/api/daily");
        if (!res.ok) throw new Error("Failed to load daily product");
        const data: DailyResponse = await res.json();
        setDaily(data);

        // Try to restore existing session
        const token = getSessionToken();
        const sessionRes = await fetch(`/api/session?token=${token}&date=${data.date}`);
        if (sessionRes.ok) {
          const session = await sessionRes.json();
          if (session?.guesses?.length > 0) {
            setGuesses(session.guesses);
            setLatestGuessIndex(-1);
            if (session.solved) {
              setStatus("won");
              setAnswer({
                name: session.guesses[session.guesses.length - 1]?.name ?? "",
                image_url: data.image_url,
              });
            } else if (session.guesses.length >= MAX_GUESSES) {
              setStatus("lost");
            }
          }
        }
      } catch {
        setError("Ekki tókst að hlaða leikinn. Reyndu aftur.");
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const handleGuess = useCallback(
    async (sku: string) => {
      if (!daily || status !== "playing") return;

      const token = getSessionToken();
      setGuessing(true);
      try {
        const res = await fetch("/api/guess", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_token: token,
            sku,
            date: daily.date,
          }),
        });

        if (!res.ok) {
          const data = await res.json();
          if (data.error === "Already guessed this product") {
            setShaking(true);
            setTimeout(() => setShaking(false), 500);
          } else if (res.status === 422) {
            setShaking(true);
            setTimeout(() => setShaking(false), 500);
            setToast("Þessi vara vantar upplýsingar og er ekki gild giskun.");
          }
          return;
        }

        const data = await res.json();
        setGuesses(data.guesses);
        setLatestGuessIndex(data.guesses.length - 1);

        if (data.solved) {
          setStatus("won");
          recordWin(daily.date);
          onStreakChange(getStreak());
          // The winning guess has the name + the daily image
          const lastGuess = data.guesses[data.guesses.length - 1];
          setAnswer({
            name: lastGuess.name,
            image_url: daily.image_url,
          });
        } else if (data.game_over) {
          setStatus("lost");
          recordLoss();
          onStreakChange(getStreak());
          if (data.answer) {
            setAnswer(data.answer);
          }
        }
      } catch {
        setError("Villa kom upp. Reyndu aftur.");
      } finally {
        setGuessing(false);
      }
    },
    [daily, status, onStreakChange]
  );

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-grey-mid border-t-blue" />
      </div>
    );
  }

  if (error || !daily) {
    return (
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="rounded-lg border-2 border-red/20 bg-red/5 px-6 py-4 text-center text-sm text-red">
          {error || "Enginn leikur í boði í dag."}
        </div>
      </div>
    );
  }

  const guessedSkus = new Set(guesses.map((g) => g.sku));
  const isGameOver = status === "won" || status === "lost";

  return (
    <div
      ref={boardRef}
      className={`flex flex-1 flex-col items-center gap-6 p-4 ${shaking ? "shake" : ""}`}
    >
      {/* Game over: result wraps around the revealed image */}
      {isGameOver && answer ? (
        <>
          <ResultScreen
            won={status === "won"}
            guesses={guesses}
            date={daily.date}
            productName={answer.name}
          >
            <SilhouetteImage
              imageUrl={daily.image_url}
              revealed={isGameOver}
              hintUsed={hintUsed}
              onUseHint={() => setHintUsed(true)}
            />
          </ResultScreen>

          {/* Guess history */}
          <GuessTable guesses={guesses} latestIndex={latestGuessIndex} showSkeleton={guessing} />
        </>
      ) : (
        <>
          {/* Title */}
          <p className="text-center text-sm text-grey-dark sm:text-base">
            Hver er vara dagsins?
          </p>

          {/* Silhouette image */}
          <SilhouetteImage
            imageUrl={daily.image_url}
            guessCount={guesses.length}
            revealed={isGameOver}
            hintUsed={hintUsed}
            onUseHint={() => setHintUsed(true)}
          />

          {/* Guess counter */}
          <p className="text-xs text-grey-mid">
            {guesses.length}/{MAX_GUESSES} tilraunir
          </p>

          {/* Guess input */}
          <GuessInput
            onGuess={handleGuess}
            disabled={isGameOver}
            guessedSkus={guessedSkus}
          />

          {/* Guess history */}
          <GuessTable guesses={guesses} latestIndex={latestGuessIndex} showSkeleton={guessing} />
        </>
      )}
    </div>
  );
}
