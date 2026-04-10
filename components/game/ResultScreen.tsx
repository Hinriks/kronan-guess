"use client";

import confetti from "canvas-confetti";
import { useEffect, useState } from "react";

import type { GuessResult } from "@/types";

interface ResultScreenProps {
  won: boolean;
  guesses: GuessResult[];
  date: string;
  productName: string;
  children: React.ReactNode;
}

function formatCountdown(): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  tomorrow.setUTCHours(0, 0, 0, 0);

  const diff = tomorrow.getTime() - now.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

function generateShareText(
  won: boolean,
  guesses: GuessResult[],
  date: string
): string {
  const header = `Krónan? 🛒 — ${date}`;
  const result = won
    ? `Leyst í ${guesses.length}/6 tilraunum`
    : `Misheppnaðist eftir 6 tilraunir`;

  const grid = guesses
    .map((g) => {
      const cat = g.clues.category === "correct" ? "✅" : "❌";
      const price =
        g.clues.price === "correct"
          ? "✅"
          : g.clues.price === "higher"
            ? "⬆️"
            : "⬇️";
      const country = g.clues.country === "correct" ? "✅" : "❌";
      const tags = g.clues.tags.length > 0 ? `🏷${g.clues.tags.length}` : "🏷0";
      return `${cat} ${price} ${country} ${tags}`;
    })
    .join("\n");

  const legend = "Flokkur | Verð | Land | Merkingar";

  return `${header}\n${result}\n\n${legend}\n${grid}`;
}

export default function ResultScreen({
  won,
  guesses,
  date,
  productName,
  children,
}: ResultScreenProps) {
  const [countdown, setCountdown] = useState(formatCountdown());
  const [copied, setCopied] = useState(false);

  // Fire confetti on win
  useEffect(() => {
    if (!won) return;

    const duration = 2000;
    const end = Date.now() + duration;

    function frame() {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ["#3B82F6", "#22C67E", "#FFBA42", "#F97044"],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ["#3B82F6", "#22C67E", "#FFBA42", "#F97044"],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }

    frame();
  }, [won]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(formatCountdown());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleShare = async () => {
    const text = generateShareText(won, guesses, date);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback silently
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      {/* Result heading */}
      <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-ink">
        {won ? "Rétt!" : "Næstum!"}
      </h2>
      <p className="text-sm text-grey-dark">
        {won
          ? `Þú fannst vöruna í ${guesses.length} ${guesses.length === 1 ? "tilraun" : "tilraunum"}!`
          : "Þú náðir því ekki í dag — reyndu aftur á morgun!"}
      </p>

      {/* Revealed product image */}
      {children}

      {/* Product name label */}
      <p className="rounded-lg border-2 border-ink/10 bg-white px-4 py-2 text-sm font-bold text-ink">
        {productName}
      </p>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleShare}
          className="btn-press rounded-lg border-2 border-blue/20 bg-blue px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-blue/90"
        >
          {copied ? "Afritað! ✓" : "Deila 📋"}
        </button>
      </div>

      {/* Countdown */}
      <div className="space-y-0.5">
        <p className="text-xs text-grey-mid">Næsta vara eftir</p>
        <p className="font-[family-name:var(--font-display)] text-lg font-bold tabular-nums text-ink">
          {countdown}
        </p>
      </div>
    </div>
  );
}
