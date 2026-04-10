"use client";

import { useState } from "react";

import GameBoard from "@/components/game/GameBoard";
import Header from "@/components/ui/Header";
import { getStreak } from "@/lib/session";

export default function Home() {
  const [streak, setStreak] = useState(() => getStreak());

  return (
    <>
      <Header streak={streak} />
      <main className="flex flex-1 flex-col">
        <GameBoard onStreakChange={setStreak} />
      </main>
      <footer className="border-t-2 border-ink/5 py-4 text-center text-xs text-grey-mid">
        Byggt með{" "}
        <a
          href="https://kronan.is"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-blue transition-colors hover:text-blue/80"
        >
          Krónan API
        </a>
      </footer>
    </>
  );
}
